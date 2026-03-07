import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { execSync } from "child_process";

export function registerTerraformValidate(server: McpServer): void {
  server.tool(
    "terraform_validate",
    "Validate Terraform configuration files for syntax and consistency errors",
    {
      working_dir: z.string().describe("Path to the Terraform working directory"),
      json: z.boolean().optional().describe("Output validation results in JSON format"),
    },
    async ({ working_dir, json }) => {
      try {
        const args: string[] = ["terraform", "validate", "-no-color"];

        if (json) args.push("-json");

        const result = execSync(args.join(" "), {
          cwd: working_dir,
          encoding: "utf-8",
          timeout: 60000,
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
