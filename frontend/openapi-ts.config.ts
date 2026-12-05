import { defineConfig } from "@hey-api/openapi-ts"

export default defineConfig({
  client: "legacy/axios",
  input: "./openapi.json",
  output: "./src/client",
  // exportSchemas: true,
  plugins: [
    {
      name: "@hey-api/sdk",
      paramsStructure: "flat",
      responseStyle: "data",
      operations: {
        strategy: "byTags",
        containerName: "{{name}}Service",
        methods: "static",
        nesting: (operation) => {
          const tag = operation.tags?.[0]
          const prefix = tag ? `${tag}-` : ""
          const id = operation.operationId ?? operation.id

          return [
            prefix && id.startsWith(prefix) ? id.slice(prefix.length) : id,
          ]
        },
      },
    },
  ],
})
