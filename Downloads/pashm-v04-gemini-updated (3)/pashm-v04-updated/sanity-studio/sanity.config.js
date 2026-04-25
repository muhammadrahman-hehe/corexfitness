import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { schemaTypes } from './schemas'
import { deskStructure } from './deskStructure.js'

export default defineConfig({
    name: 'default',
    title: 'PASHM Store',

    projectId: 'f7essvn6',
    dataset: 'production',

    plugins: [structureTool({ structure: deskStructure })],

    schema: {
        types: schemaTypes,
    },
})
