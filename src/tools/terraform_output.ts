import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { execSync } from "child_process";

export function registerTerraformOutput(server: McpServer): void {
  server.tool(
    "terraform_output",
    "Read output values from the Terraform state",
    {
      working_dir: z.string().describe("Path to the Terraform working directory"),
      name: z.string().optional().describe("Name of a specific output to retrieve"),
      json: z.boolean().optional().describe("Output in JSON format"),
    },
    async ({ working_dir, name, json }) => {
      try {
        const args: string[] = ["terraform", "output", "-no-color"];

        if (json) args.push("-json");
        if (name) args.push(name);

        const result = execSync(args.join(" "), {
          cwd: working_dir,
          encoding: "utf-8",
          timeout: 30000,
        });

        return {
          content: [{ type: "text" as const, text: result || "No outputs defined." }],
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
