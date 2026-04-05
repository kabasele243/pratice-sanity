import type {StructureResolver} from 'sanity/structure'

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Sport Bet CMS')
    .items([
      // --- Matches ---
      S.listItem()
        .title('Matches')
        .child(
          S.list()
            .title('Matches')
            .items([
              S.listItem()
                .title('All Matches')
                .child(S.documentTypeList('match').title('All Matches')),
              S.divider(),
              S.listItem()
                .title('Live')
                .child(
                  S.documentTypeList('match')
                    .title('Live Matches')
                    .filter('_type == "match" && status == "live"'),
                ),
              S.listItem()
                .title('Upcoming')
                .child(
                  S.documentTypeList('match')
                    .title('Upcoming Matches')
                    .filter('_type == "match" && status == "upcoming"'),
                ),
              S.listItem()
                .title('Finished')
                .child(
                  S.documentTypeList('match')
                    .title('Finished Matches')
                    .filter('_type == "match" && status == "finished"'),
                ),
              S.listItem()
                .title('Cancelled')
                .child(
                  S.documentTypeList('match')
                    .title('Cancelled Matches')
                    .filter('_type == "match" && status == "cancelled"'),
                ),
              S.divider(),
              S.listItem()
                .title('Featured')
                .child(
                  S.documentTypeList('match')
                    .title('Featured Matches')
                    .filter('_type == "match" && isFeatured == true'),
                ),
            ]),
        ),

      S.divider(),

      // --- Reference Data ---
      S.listItem()
        .title('Sports')
        .child(S.documentTypeList('sport').title('Sports')),

      S.listItem()
        .title('Leagues')
        .child(S.documentTypeList('league').title('Leagues')),

      S.listItem()
        .title('Teams')
        .child(S.documentTypeList('team').title('Teams')),

      S.divider(),

      // --- SDUI Screens ---
      S.listItem()
        .title('Screens')
        .child(S.documentTypeList('screen').title('Screens')),
    ])
