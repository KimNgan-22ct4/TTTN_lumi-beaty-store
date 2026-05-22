#!/usr/bin/env python3
"""Convert a constrained MySQL/MariaDB dump to PostgreSQL SQL.

This converter is designed for the dump and Prisma migration files in this
workspace. It handles the patterns currently used there:

- CREATE TABLE with MySQL types/options
- INSERT INTO with MySQL string escaping
- ALTER TABLE for keys, foreign keys, and AUTO_INCREMENT

It intentionally does not try to be a fully generic SQL parser.
"""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path


IDENT_RE = re.compile(r"\s*([`\"])(.+?)\1\s*(.*)", re.S)


def quote_ident(name: str) -> str:
    return f'"{name}"'


def parse_identifier_and_rest(text: str) -> tuple[str, str]:
    match = IDENT_RE.match(text)
    if not match:
        raise ValueError(f"Expected quoted identifier in: {text[:120]!r}")
    return match.group(2), match.group(3).strip()


def find_matching_paren(text: str, open_index: int) -> int:
    depth = 0
    in_string = False
    escaped = False
    for index in range(open_index, len(text)):
        char = text[index]
        if in_string:
            if escaped:
                escaped = False
            elif char == "\\":
                escaped = True
            elif char == "'":
                in_string = False
            continue
        if char == "'":
            in_string = True
            continue
        if char == "(":
            depth += 1
        elif char == ")":
            depth -= 1
            if depth == 0:
                return index
    raise ValueError("Unmatched parenthesis")


def split_sql_statements(text: str) -> list[str]:
    statements: list[str] = []
    buf: list[str] = []
    in_string = False
    in_line_comment = False
    in_block_comment = False
    escaped = False
    i = 0
    while i < len(text):
        char = text[i]
        nxt = text[i + 1] if i + 1 < len(text) else ""

        if in_line_comment:
            if char == "\n":
                in_line_comment = False
            i += 1
            continue

        if in_block_comment:
            if char == "*" and nxt == "/":
                in_block_comment = False
                i += 2
                continue
            i += 1
            continue

        if in_string:
            buf.append(char)
            if escaped:
                escaped = False
            elif char == "\\":
                escaped = True
            elif char == "'":
                in_string = False
            i += 1
            continue

        if char == "-" and nxt == "-" and (i == 0 or text[i - 1] in " \t\r\n"):
            in_line_comment = True
            i += 2
            continue

        if char == "/" and nxt == "*":
            in_block_comment = True
            i += 2
            continue

        if char == "'":
            in_string = True
            buf.append(char)
            i += 1
            continue

        if char == ";":
            statement = "".join(buf).strip()
            if statement:
                statements.append(statement)
            buf = []
            i += 1
            continue

        buf.append(char)
        i += 1

    tail = "".join(buf).strip()
    if tail:
        statements.append(tail)
    return statements


def split_top_level(text: str, delimiter: str = ",") -> list[str]:
    items: list[str] = []
    buf: list[str] = []
    in_string = False
    escaped = False
    depth = 0

    for char in text:
        if in_string:
            buf.append(char)
            if escaped:
                escaped = False
            elif char == "\\":
                escaped = True
            elif char == "'":
                in_string = False
            continue

        if char == "'":
            in_string = True
            buf.append(char)
            continue

        if char == "(":
            depth += 1
            buf.append(char)
            continue

        if char == ")":
            depth -= 1
            buf.append(char)
            continue

        if char == delimiter and depth == 0:
            item = "".join(buf).strip()
            if item:
                items.append(item)
            buf = []
            continue

        buf.append(char)

    tail = "".join(buf).strip()
    if tail:
        items.append(tail)
    return items


def mysql_unescape(value: str) -> str:
    result: list[str] = []
    i = 0
    while i < len(value):
        char = value[i]
        if char == "\\" and i + 1 < len(value):
            nxt = value[i + 1]
            mapping = {
                "0": "\0",
                "b": "\b",
                "n": "\n",
                "r": "\r",
                "t": "\t",
                "Z": "\x1A",
                "\\": "\\",
                "'": "'",
                '"': '"',
            }
            result.append(mapping.get(nxt, nxt))
            i += 2
            continue
        result.append(char)
        i += 1
    return "".join(result)


def pg_string_literal(value: str) -> str:
    return "'" + value.replace("'", "''") + "'"


def normalize_json_text(value: str) -> str:
    return json.dumps(json.loads(value), ensure_ascii=False, separators=(",", ":"))


def transform_type(rest: str, *, is_json: bool, is_boolean: bool) -> str:
    output = rest
    output = re.sub(
        r"\s+CHARACTER SET\s+\w+(?:\s+COLLATE\s+\w+)?",
        "",
        output,
        flags=re.I,
    )
    output = re.sub(r"\s+COLLATE\s+\w+", "", output, flags=re.I)
    output = re.sub(
        r"\s+CHECK\s*\(\s*json_valid\s*\([^)]+\)\s*\)",
        "",
        output,
        flags=re.I,
    )

    if is_json:
        output = re.sub(r"^\s*(?:longtext|json)\b", "JSONB", output, count=1, flags=re.I)
    else:
        output = re.sub(r"^\s*longtext\b", "TEXT", output, count=1, flags=re.I)

    output = re.sub(r"\bdatetime\s*\(\s*3\s*\)", "TIMESTAMP(3)", output, flags=re.I)
    output = re.sub(r"\bcurrent_timestamp\s*\(\s*3\s*\)", "CURRENT_TIMESTAMP(3)", output, flags=re.I)
    output = re.sub(r"\bbigint\s*\(\s*\d+\s*\)\s+unsigned\b", "BIGINT", output, flags=re.I)
    output = re.sub(r"\bint\s*\(\s*\d+\s*\)\s+unsigned\b", "INTEGER", output, flags=re.I)
    output = re.sub(r"\bbigint\s*\(\s*\d+\s*\)\b", "BIGINT", output, flags=re.I)
    output = re.sub(r"\bint\s*\(\s*\d+\s*\)\b", "INTEGER", output, flags=re.I)
    output = re.sub(r"tinyint\s*\(\s*1\s*\)", "BOOLEAN", output, flags=re.I)
    output = re.sub(r"\bunsigned\b", "", output, flags=re.I)
    output = re.sub(r"\s+", " ", output).strip()

    if "auto_increment" in output.lower():
        output = re.sub(r"\s+AUTO_INCREMENT\b", "", output, flags=re.I).strip()
        match = re.match(r"^([A-Z]+(?:\(\d+\))?)(.*)$", output, re.I)
        if not match:
            raise ValueError(f"Unable to rewrite AUTO_INCREMENT column: {rest!r}")
        type_part = match.group(1)
        remainder = match.group(2).strip()
        output = f"{type_part} GENERATED BY DEFAULT AS IDENTITY"
        if remainder:
            output += f" {remainder}"

    if is_boolean:
        output = re.sub(r"\bDEFAULT\s+0\b", "DEFAULT FALSE", output, flags=re.I)
        output = re.sub(r"\bDEFAULT\s+1\b", "DEFAULT TRUE", output, flags=re.I)

    return output


def parse_column_list(text: str) -> str:
    columns = split_top_level(text)
    return ", ".join(quote_ident(col.strip("`\" ")) for col in columns)


def parse_create_table(
    statement: str,
    table_meta: dict[str, dict[str, set[str] | dict[str, str]]],
) -> list[str]:
    prefix = "CREATE TABLE"
    remainder = statement[len(prefix) :].strip()
    table_name, remainder = parse_identifier_and_rest(remainder)
    open_paren = remainder.find("(")
    if open_paren == -1:
        raise ValueError(f"Missing opening parenthesis in CREATE TABLE for {table_name}")
    close_paren = find_matching_paren(remainder, open_paren)
    body = remainder[open_paren + 1 : close_paren]

    meta = table_meta.setdefault(
        table_name,
        {
            "boolean": set(),
            "json": set(),
            "identity": {},
        },
    )

    column_lines: list[str] = []
    post_create: list[str] = []

    for item in split_top_level(body):
        upper_item = item.upper()

        if item.startswith(("`", '"')):
            column_name, rest = parse_identifier_and_rest(item)
            lower_rest = rest.lower()
            is_json = "json_valid" in lower_rest or re.match(r"^\s*json\b", lower_rest) is not None
            is_boolean = (
                re.search(r"tinyint\s*\(\s*1\s*\)", lower_rest) is not None
                or re.match(r"^\s*boolean\b", lower_rest) is not None
            )

            if is_json:
                meta["json"].add(column_name)
            if is_boolean:
                meta["boolean"].add(column_name)
            if "auto_increment" in lower_rest:
                meta["identity"][column_name] = ""

            column_sql = transform_type(rest, is_json=is_json, is_boolean=is_boolean)
            column_lines.append(f"  {quote_ident(column_name)} {column_sql}")
            continue

        primary_match = re.match(r"^PRIMARY\s+KEY\s*\((.+)\)$", item, flags=re.I | re.S)
        if primary_match:
            post_create.append(
                f"ALTER TABLE {quote_ident(table_name)} ADD PRIMARY KEY ({parse_column_list(primary_match.group(1))});"
            )
            continue

        unique_match = re.match(
            r"^UNIQUE\s+(?:INDEX|KEY)\s+([`\"].+?[`\"]|\w+)\s*\((.+)\)$",
            item,
            flags=re.I | re.S,
        )
        if unique_match:
            raw_name = unique_match.group(1).strip("`\" ")
            post_create.append(
                f"ALTER TABLE {quote_ident(table_name)} ADD CONSTRAINT {quote_ident(raw_name)} UNIQUE ({parse_column_list(unique_match.group(2))});"
            )
            continue

        index_match = re.match(
            r"^(?:INDEX|KEY)\s+([`\"].+?[`\"]|\w+)\s*\((.+)\)$",
            item,
            flags=re.I | re.S,
        )
        if index_match:
            raw_name = index_match.group(1).strip("`\" ")
            post_create.append(
                f"CREATE INDEX {quote_ident(raw_name)} ON {quote_ident(table_name)} ({parse_column_list(index_match.group(2))});"
            )
            continue

        raise ValueError(f"Unsupported CREATE TABLE item for {table_name}: {item}")

    output = [f"CREATE TABLE {quote_ident(table_name)} (\n" + ",\n".join(column_lines) + "\n);"]
    output.extend(post_create)
    return output


def parse_insert(
    statement: str,
    table_meta: dict[str, dict[str, set[str] | dict[str, str]]],
) -> str:
    match = re.match(
        r"^INSERT\s+INTO\s+([`\"].+?[`\"])\s*\((.+)\)\s*VALUES\s*(.+)$",
        statement,
        flags=re.I | re.S,
    )
    if not match:
        raise ValueError(f"Unsupported INSERT statement: {statement[:120]!r}")

    table_name = match.group(1).strip("`\" ")
    columns = [col.strip("`\" ") for col in split_top_level(match.group(2))]
    values_blob = match.group(3).strip()
    meta = table_meta.get(table_name, {"boolean": set(), "json": set()})
    boolean_columns = meta.get("boolean", set())
    json_columns = meta.get("json", set())

    rows: list[list[str]] = []
    i = 0
    while i < len(values_blob):
        while i < len(values_blob) and values_blob[i] in " \t\r\n,":
            i += 1
        if i >= len(values_blob):
            break
        if values_blob[i] != "(":
            raise ValueError(f"Expected '(' while parsing INSERT for {table_name}")
        close_index = find_matching_paren(values_blob, i)
        row_text = values_blob[i + 1 : close_index]
        rows.append(split_top_level(row_text))
        i = close_index + 1

    rendered_rows: list[str] = []
    for row in rows:
        rendered_values: list[str] = []
        for column_name, token in zip(columns, row, strict=True):
            token = token.strip()
            if token.upper() == "NULL":
                rendered_values.append("NULL")
                continue

            if token.startswith("'") and token.endswith("'"):
                unescaped = mysql_unescape(token[1:-1])
                if column_name in json_columns:
                    rendered_values.append(f"{pg_string_literal(normalize_json_text(unescaped))}::jsonb")
                else:
                    rendered_values.append(pg_string_literal(unescaped))
                continue

            if column_name in boolean_columns and token in {"0", "1"}:
                rendered_values.append("TRUE" if token == "1" else "FALSE")
                continue

            if column_name in json_columns:
                rendered_values.append(f"{pg_string_literal(normalize_json_text(token))}::jsonb")
                continue

            rendered_values.append(token)

        rendered_rows.append("(" + ", ".join(rendered_values) + ")")

    column_sql = ", ".join(quote_ident(column) for column in columns)
    return (
        f"INSERT INTO {quote_ident(table_name)} ({column_sql}) VALUES\n"
        + ",\n".join(rendered_rows)
        + ";"
    )


def parse_alter_table(statement: str) -> list[str]:
    match = re.match(r"^ALTER\s+TABLE\s+([`\"].+?[`\"])\s+(.+)$", statement, flags=re.I | re.S)
    if not match:
        raise ValueError(f"Unsupported ALTER TABLE statement: {statement[:120]!r}")

    table_name = match.group(1).strip("`\" ")
    remainder = match.group(2).strip()
    parts = split_top_level(remainder)
    output: list[str] = []

    index = 0
    while index < len(parts):
        item = parts[index].strip()

        primary_match = re.match(r"^ADD\s+PRIMARY\s+KEY\s*\((.+)\)$", item, flags=re.I | re.S)
        if primary_match:
            output.append(
                f"ALTER TABLE {quote_ident(table_name)} ADD PRIMARY KEY ({parse_column_list(primary_match.group(1))});"
            )
            index += 1
            continue

        unique_match = re.match(
            r"^ADD\s+UNIQUE\s+KEY\s+([`\"].+?[`\"]|\w+)\s*\((.+)\)$",
            item,
            flags=re.I | re.S,
        )
        if unique_match:
            index_name = unique_match.group(1).strip("`\" ")
            output.append(
                f"ALTER TABLE {quote_ident(table_name)} ADD CONSTRAINT {quote_ident(index_name)} UNIQUE ({parse_column_list(unique_match.group(2))});"
            )
            index += 1
            continue

        index_match = re.match(
            r"^ADD\s+KEY\s+([`\"].+?[`\"]|\w+)\s*\((.+)\)$",
            item,
            flags=re.I | re.S,
        )
        if index_match:
            index_name = index_match.group(1).strip("`\" ")
            output.append(
                f"CREATE INDEX {quote_ident(index_name)} ON {quote_ident(table_name)} ({parse_column_list(index_match.group(2))});"
            )
            index += 1
            continue

        fk_match = re.match(
            r"^ADD\s+CONSTRAINT\s+([`\"].+?[`\"]|\w+)\s+FOREIGN\s+KEY\s*\((.+)\)\s+REFERENCES\s+([`\"].+?[`\"]|\w+)\s*\((.+)\)(.*)$",
            item,
            flags=re.I | re.S,
        )
        if fk_match:
            constraint_name = fk_match.group(1).strip("`\" ")
            referenced_table = fk_match.group(3).strip("`\" ")
            tail = fk_match.group(5).strip()
            output.append(
                f"ALTER TABLE {quote_ident(table_name)} ADD CONSTRAINT {quote_ident(constraint_name)} FOREIGN KEY ({parse_column_list(fk_match.group(2))}) REFERENCES {quote_ident(referenced_table)} ({parse_column_list(fk_match.group(4))})"
                + (f" {tail}" if tail else "")
                + ";"
            )
            index += 1
            continue

        modify_match = re.match(
            r"^MODIFY\s+([`\"].+?[`\"])\s+.+?\bAUTO_INCREMENT\b(?:\s*,\s*AUTO_INCREMENT\s*=\s*(\d+))?$",
            item,
            flags=re.I | re.S,
        )
        if modify_match:
            column_name = modify_match.group(1).strip("`\" ")
            restart_with = int(modify_match.group(2) or "1")
            if restart_with == 1 and index + 1 < len(parts):
                next_part = parts[index + 1].strip()
                next_match = re.match(r"^AUTO_INCREMENT\s*=\s*(\d+)$", next_part, flags=re.I)
                if next_match:
                    restart_with = int(next_match.group(1))
                    index += 1
            sequence_name = f"{table_name}_{column_name}_seq"
            output.extend(
                [
                    f"CREATE SEQUENCE IF NOT EXISTS {quote_ident(sequence_name)} AS BIGINT;",
                    f"ALTER SEQUENCE {quote_ident(sequence_name)} OWNED BY {quote_ident(table_name)}.{quote_ident(column_name)};",
                    f"ALTER TABLE {quote_ident(table_name)} ALTER COLUMN {quote_ident(column_name)} SET DEFAULT nextval({pg_string_literal(sequence_name)});",
                    (
                        f"SELECT setval({pg_string_literal(sequence_name)}, "
                        f"GREATEST(COALESCE((SELECT MAX({quote_ident(column_name)}) FROM {quote_ident(table_name)}), 0) + 1, {restart_with}), false);"
                    ),
                ]
            )
            index += 1
            continue

        auto_increment_only = re.match(r"^AUTO_INCREMENT\s*=\s*\d+$", item, flags=re.I)
        if auto_increment_only:
            index += 1
            continue

        raise ValueError(f"Unsupported ALTER TABLE item for {table_name}: {item}")
        
    return output


def convert_mysql_to_postgres(sql_text: str) -> str:
    table_meta: dict[str, dict[str, set[str] | dict[str, str]]] = {}
    output_lines = [
        "SET client_encoding = 'UTF8';",
        "BEGIN;",
    ]

    for statement in split_sql_statements(sql_text):
        upper = statement.upper()

        if upper.startswith("SET "):
            continue
        if upper == "START TRANSACTION":
            continue
        if upper == "COMMIT":
            continue

        if upper.startswith("CREATE TABLE"):
            output_lines.extend(parse_create_table(statement, table_meta))
            continue

        if upper.startswith("INSERT INTO"):
            output_lines.append(parse_insert(statement, table_meta))
            continue

        if upper.startswith("ALTER TABLE"):
            output_lines.extend(parse_alter_table(statement))
            continue

        raise ValueError(f"Unsupported statement: {statement[:120]!r}")

    output_lines.append("COMMIT;")
    return "\n\n".join(output_lines) + "\n"


def main() -> None:
    parser = argparse.ArgumentParser(description="Convert MySQL dump SQL to PostgreSQL SQL.")
    parser.add_argument("input", type=Path, help="Path to the MySQL SQL file")
    parser.add_argument("output", type=Path, help="Path to write the PostgreSQL SQL file")
    args = parser.parse_args()

    source = args.input.read_text(encoding="utf-8")
    converted = convert_mysql_to_postgres(source)
    args.output.write_text(converted, encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
