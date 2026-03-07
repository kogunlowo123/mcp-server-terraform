import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { execSync } from "child_process";

export function registerTerraformStateList(server: McpServer): void {
  server.tool(
    "terraform_state_list",
    "List all resources tracked in the Terraform state file",
    {
      working_dir: z.string().describe("Path to the Terraform working directory"),
      filter: z.string().optional().describe("Filter resources by address prefix"),
    },
    async ({ working_dir, filter }) => {
      try {
        const args: string[] = ["terraform", "state", "list"];

        if (filter) args.push(filter);

        const result = execSync(args.join(" "), {
          cwd: working_dir,
          encoding: "utf-8",
          timeout: 30000,
        });

        return {
          content: [{ type: "text" as const, text: result || "No resources found in state." }],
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
