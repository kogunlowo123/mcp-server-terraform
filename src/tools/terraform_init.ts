import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { execSync } from "child_process";

export function registerTerraformInit(server: McpServer): void {
  server.tool(
    "terraform_init",
    "Initialize a Terraform working directory, downloading providers and modules",
    {
      working_dir: z.string().describe("Path to the Terraform working directory"),
      backend_config: z.record(z.string()).optional().describe("Backend configuration key-value pairs"),
      upgrade: z.boolean().optional().describe("Upgrade modules and plugins to latest versions"),
      reconfigure: z.boolean().optional().describe("Reconfigure backend, ignoring saved configuration"),
    },
    async ({ working_dir, backend_config, upgrade, reconfigure }) => {
      try {
        const args: string[] = ["terraform", "init", "-no-color", "-input=false"];

        if (upgrade) args.push("-upgrade");
        if (reconfigure) args.push("-reconfigure");
        if (backend_config) {
          for (const [key, value] of Object.entries(backend_config)) {
            args.push(`-backend-config=${key}=${value}`);
          }
        }

        const result = execSync(args.join(" "), {
          cwd: working_dir,
          encoding: "utf-8",
          timeout: 120000,
        });

        return {
          content: [{ type: "text" as const, text: result }],
        };
      } catch (error: any) {
        return {
          content: [{ type: "text" as const, text: `Error: ${error.message}\n${error.stderr || ""}` }],
          isError: true,
        };
      }
    }
  );
}
