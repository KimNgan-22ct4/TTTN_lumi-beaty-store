import { prisma } from "@/lib/prisma";


export const metadata = { title: "Cài đặt — Admin | Lumi Beauty" };
export default async function AdminSettingsPage() {
  const settings = await prisma.setting.findMany({
    orderBy: { id: "asc" },
    take: 50,
  });

  return (
    <div className="grid gap-6">
      <section>
        <span className="marketing-text">System</span>
        <h1 className="section-title">Settings</h1>
      </section>

      <div className="panel overflow-hidden">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Group</th>
              <th>Key</th>
              <th>Type</th>
              <th>Value</th>
            </tr>
          </thead>
          <tbody>
            {settings.map((setting) => (
              <tr key={setting.id.toString()}>
                <td>{setting.groupName}</td>
                <td>{setting.key}</td>
                <td>{setting.type}</td>
                <td className="max-w-[460px] break-words text-sm text-zinc-600">
                  {setting.value || JSON.stringify(setting.payload)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
