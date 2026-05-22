import { prisma } from "@/lib/prisma";
import { formatCompactDate } from "@/lib/utils";


export const metadata = { title: "Khách hàng — Admin | Lumi Beauty" };
export default async function AdminCustomersPage() {
  const users = await prisma.user.findMany({
    where: { role: "customer" },
    orderBy: { id: "desc" },
    take: 50,
  });

  return (
    <div className="grid gap-6">
      <section>
        <span className="marketing-text">People</span>
        <h1 className="section-title">Customers</h1>
      </section>

      <div className="panel overflow-hidden">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Tên</th>
              <th>Email</th>
              <th>Điện thoại</th>
              <th>Vai trò</th>
              <th>Tạo lúc</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id.toString()}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.phone || "-"}</td>
                <td>{user.role}</td>
                <td>{formatCompactDate(user.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
