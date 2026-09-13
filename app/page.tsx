import { db } from "@/lib/db";
import { RolePicker } from "@/components/role-picker";

export default async function Home() {
  const [sppgs, peternaks] = await Promise.all([
    db.sppg.findMany({ orderBy: { name: "asc" } }),
    db.peternakMaggot.findMany({ orderBy: { name: "asc" } }),
  ]);

  return <RolePicker sppgs={sppgs} peternaks={peternaks} />;
}
