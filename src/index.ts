import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { registerTerraformInit } from "./tools/terraform_init.js";
import { registerTerraformPlan } from "./tools/terraform_plan.js";
import { registerTerraformApply } from "./tools/terraform_apply.js";
import { registerTerraformValidate } from "./tools/terraform_validate.js";
import { registerTerraformStateList } from "./tools/terraform_state_list.js";
import { registerTerraformOutput } from "./tools/terraform_output.js";

const server = new McpServer({
  name: "mcp-server-terraform",
  version: "1.0.0",
  description: "MCP server providing Terraform infrastructure-as-code tools",
});

// Register all Terraform tools
registerTerraformInit(server);
registerTerraformPlan(server);
registerTerraformApply(server);
registerTerraformValidate(server);
registerTerraformStateList(server);
registerTerraformOutput(server);

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("MCP Terraform Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
