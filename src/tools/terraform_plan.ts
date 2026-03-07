import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { execSync } from "child_process";

export function registerTerraformPlan(server: McpServer): void {
  server.tool(
    "terraform_plan",
    "Generate and show a Terraform execution plan for infrastructure changes",
    {
      working_dir: z.string().describe("Path to the Terraform working directory"),
      var_file: z.string().optional().describe("Path to a variables file"),
      target: z.string().optional().describe("Resource address to target"),
      destroy: z.boolean().optional().describe("Generate a destroy plan"),
      out: z.string().optional().describe("Path to save the plan file"),
    },
    async ({ working_dir, var_file, target, destroy, out }) => {
      try {
        const args: string[] = ["terraform", "plan", "-no-color", "-input=false"];

        if (var_file) args.push(`-var-file=${var_file}`);
        if (target) args.push(`-target=${target}`);
        if (destroy) args.push("-destroy");
        if (out) args.push(`-out=${out}`);

        const result = execSync(args.join(" "), {
          cwd: working_dir,
          encoding: "utf-8",
          timeout: 300000,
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
