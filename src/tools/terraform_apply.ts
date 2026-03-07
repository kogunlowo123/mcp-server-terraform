import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { execSync } from "child_process";

export function registerTerraformApply(server: McpServer): void {
  server.tool(
    "terraform_apply",
    "Apply Terraform changes to reach the desired infrastructure state",
    {
      working_dir: z.string().describe("Path to the Terraform working directory"),
      plan_file: z.string().optional().describe("Path to a saved plan file to apply"),
      var_file: z.string().optional().describe("Path to a variables file"),
      target: z.string().optional().describe("Resource address to target"),
      auto_approve: z.boolean().default(true).describe("Skip interactive approval"),
    },
    async ({ working_dir, plan_file, var_file, target, auto_approve }) => {
      try {
        const args: string[] = ["terraform", "apply", "-no-color", "-input=false"];

        if (auto_approve) args.push("-auto-approve");
        if (var_file) args.push(`-var-file=${var_file}`);
        if (target) args.push(`-target=${target}`);
        if (plan_file) args.push(plan_file);

        const result = execSync(args.join(" "), {
          cwd: working_dir,
          encoding: "utf-8",
          timeout: 600000,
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
