/* Studio 7 moved this hook to an internal entry that can change in any release,
   with no public replacement yet. Check publishing after every sanity update. */
import { useDocumentOperation } from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'

/* Every Studio user shares one Sanity robot token, so Sanity's own history
   cannot tell people apart. Publishing stamps the Zitadel identity on the
   document instead. */
export const lastEditedByField = {
  name: 'lastEditedBy',
  title: 'Last published by',
  type: 'object',
  readOnly: true,
  options: { collapsible: true, collapsed: true },
  fields: [
    { name: 'name', title: 'Name', type: 'string' },
    { name: 'email', title: 'Email', type: 'string' },
    { name: 'zitadelId', title: 'Zitadel user ID', type: 'string' },
    { name: 'at', title: 'At', type: 'datetime' },
  ],
}

export function withEditorStamp(PublishAction, user) {
  function StampedPublishAction(props) {
    const { patch } = useDocumentOperation(props.id, props.type)
    const original = PublishAction(props)
    if (!original) return original
    return {
      ...original,
      onHandle: () => {
        patch.execute([
          {
            set: {
              lastEditedBy: {
                name: user.name || '',
                email: user.email || '',
                zitadelId: user.id || '',
                at: new Date().toISOString(),
              },
            },
          },
        ])
        original.onHandle?.()
      },
    }
  }
  StampedPublishAction.action = PublishAction.action
  StampedPublishAction.displayName = 'StampedPublishAction'
  return StampedPublishAction
}
