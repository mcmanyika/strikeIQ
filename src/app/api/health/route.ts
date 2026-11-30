import { providerStatus } from "@/lib/providers/registry";

export async function GET() {
  return Response.json({
    ok: true,
    providers: providerStatus(),
  });
}
