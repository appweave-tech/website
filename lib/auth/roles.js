/* Zitadel role keys (project "appweave-website") and what each one sees in the
   Studio. This file is imported by both the server and the Studio bundle, so it
   must stay free of secrets.

   IMPORTANT: the type lists only shape the Studio UI (desk structure, "create new"
   menu, document actions). Every signed-in person works through the same Sanity
   editor token, which can technically write any document type. Access to the
   Studio itself is enforced on the server by the Zitadel session. */

export const ROLE_ADMIN = 'site:admin'
export const ROLE_CAREERS = 'careers:manager'
export const ROLE_BLOG = 'blog:author'

export const STUDIO_ROLES = [ROLE_ADMIN, ROLE_CAREERS, ROLE_BLOG]

const ROLE_TYPES = {
  [ROLE_BLOG]: ['post', 'author', 'category'],
  [ROLE_CAREERS]: ['career'],
}

/* null means "every type". */
export function allowedTypesFor(roles = []) {
  if (roles.includes(ROLE_ADMIN)) return null
  const types = new Set()
  for (const role of roles) {
    for (const type of ROLE_TYPES[role] || []) types.add(type)
  }
  return [...types]
}

export function hasStudioAccess(roles = []) {
  return roles.some((role) => STUDIO_ROLES.includes(role))
}

export function isAdmin(roles = []) {
  return roles.includes(ROLE_ADMIN)
}
