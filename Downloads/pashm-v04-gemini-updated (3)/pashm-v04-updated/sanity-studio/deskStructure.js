export const deskStructure = (S) =>
  S.list()
    .title('Content')
    .items([
      S.listItem()
        .title('Site Settings')
        .schemaType('siteSettings')
        .child(S.document().schemaType('siteSettings').documentId('siteSettings').title('Site Settings')),
      S.listItem()
        .title('Page Content')
        .schemaType('pageContent')
        .child(S.document().schemaType('pageContent').documentId('pageContent').title('Page Content')),
      S.divider(),
      ...S.documentTypeListItems().filter(
        (listItem) => !['siteSettings', 'pageContent'].includes(listItem.getId())
      ),
    ]);
