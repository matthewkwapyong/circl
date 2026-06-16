import { headers } from "next/headers";

export async function getServerPathname() {
  const pathname = (await headers()).get("pathname");
  return pathname as string;
}