import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { visionTool } from '@sanity/vision'
import { schemaTypes } from './schemas'
import { allowedTypesFor, isAdmin } from '../lib/auth/roles'
import { createZitadelAuthStore } from './auth/zitadelAuthStore'
import { lastEditedByField, withEditorStamp } from './editorStamp'

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || ''
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production'

/* The /studio config, built per signed-in person. Role limits here are UI only:
   they decide what the desk lists, what can be created, and which documents
   show edit and publish actions. See lib/auth/roles.js. */
export function createStudioConfig({ token, user, roles }) {
  const allowed = allowedTypesFor(roles)
  const can = (type) => allowed === null || allowed.includes(type)

  const types = schemaTypes.map((type) => {
    if (type.type !== 'document') return type
    return {
      ...type,
      /* Documents outside the role open read-only, so nothing is changed by
         accident if someone reaches one through search or a reference. */
      readOnly: can(type.name) ? type.readOnly : true,
      fields: [...type.fields, lastEditedByField],
    }
  })

  return defineConfig({
    name: 'default',
    title: 'AppWeave Studio',
    projectId,
    dataset,
    basePath: '/studio',
    auth: createZitadelAuthStore({ projectId, dataset, token, user }),

    plugins: [
      structureTool({
        structure: (S) =>
          S.list()
            .title('Content')
            .items(S.documentTypeListItems().filter((item) => can(item.getId()))),
      }),
      ...(isAdmin(roles) ? [visionTool()] : []),
    ],

    schema: {
      types,
      templates: (prev) => prev.filter((template) => can(template.schemaType)),
    },

    document: {
      actions: (prev, context) => {
        if (!can(context.schemaType)) return []
        return prev.map((action) => (action.action === 'publish' ? withEditorStamp(action, user) : action))
      },
      newDocumentOptions: (prev) => prev.filter((item) => can(item.templateId)),
    },
  })
}
