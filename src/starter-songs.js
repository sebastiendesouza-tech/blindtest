// SDS starter catalog: links only; playback always stays in the YouTube player.
const rows = [
  // 1960s · France
  ['France Gall','Poupée de cire, poupée de son','1960','gkaBVo-mQqg'],
  ['Françoise Hardy','Tous les garçons et les filles','1960','m94_C8Z7wLk'],
  ['Johnny Hallyday','Noir c’est noir','1960','HnXvjbPsyss'],
  ['Mireille Mathieu','Mon credo','1960','gYF-UQFjs9Y'],
  ['Joe Dassin','Les Champs-Élysées','1960','bb-DKKRN4o8'],
  // 1960s · International
  ['The Beatles','Hey Jude','1960','A_MjCqQoLLA'],
  ['The Rolling Stones','Paint It, Black','1960','O4irXQhgMqg'],
  ['Nancy Sinatra','These Boots Are Made for Walkin’','1960','GM1kzbAgo_E'],
  ['Aretha Franklin','Respect','1960','6FOUqQt3Kg0'],
  ['The Animals','The House of the Rising Sun','1960','4-43lLKaqBQ'],
  // 1970s · France
  ['Joe Dassin','L’été indien','1970','Vvh2aBdb4eY'],
  ['Claude François','Le lundi au soleil','1970','u2gYndiOTkg'],
  ['Mike Brant','Laisse-moi t’aimer','1970','1N1tWDdWi_c'],
  ['Sheila','Les Rois mages','1970','4pymGINX9AE'],
  ['Michel Fugain','Une belle histoire','1970','uWw1a7ZxMK4'],
  // 1970s · International
  ['ABBA','Dancing Queen','1970','xFrGuyw1V8s'],
  ['Queen','Don’t Stop Me Now','1970','HgzGwKwLmgM'],
  ['Bee Gees','Stayin’ Alive','1970','I_izvAbhExY'],
  ['Boney M.','Rasputin','1970','16y1AkoZkmQ'],
  ['Fleetwood Mac','Dreams','1970','Y3ywicffOj4'],
  // 1980s · France
  ['Jean-Jacques Goldman','Quand la musique est bonne','1980','-boDeijWuOY'],
  ['Indochine','L’Aventurier','1980','M7X6oYg6iro'],
  ['France Gall','Ella, elle l’a','1980','lgHGU8gqz9U'],
  ['Desireless','Voyage, voyage','1980','NlgmH5q9uNk'],
  ['Daniel Balavoine','L’Aziza','1980','A6R1C0pzVqs'],
  // 1980s · International
  ['a-ha','Take On Me','1980','djV11Xbc914'],
  ['Madonna','Like a Prayer','1980','79fzeNUqQbQ'],
  ['Michael Jackson','Billie Jean','1980','Zi_XLOBDo_Y'],
  ['Bon Jovi','Livin’ on a Prayer','1980','lDK9QqIzhwk'],
  ['Toto','Africa','1980','FTQbiNvZqaY'],
  // 1990s · France
  ['Manau','La tribu de Dana','1990','80hMEKlLVgQ'],
  ['IAM','Je danse le mia','1990','7ceNf9qJjgc'],
  ['Céline Dion','Pour que tu m’aimes encore','1990','AzaTyxMduH4'],
  ['Mylène Farmer','Désenchantée','1990','R2rD5f3M6ks'],
  ['Axelle Red','Sensualité','1990','iXKkxZ7U-lo'],
  // 1990s · International
  ['Nirvana','Smells Like Teen Spirit','1990','hTWKbfoikeg'],
  ['Spice Girls','Wannabe','1990','gJLIiF15wjQ'],
  ['Britney Spears','…Baby One More Time','1990','C-u5WLJ9Yk4'],
  ['Oasis','Wonderwall','1990','bx1Bh8ZvH84'],
  ['TLC','No Scrubs','1990','FrLequ6dUdM'],
  // 2000s · France
  ['Kyo','Dernière danse','2000','aU_TQcyGkvY'],
  ['Amel Bent','Ma philosophie','2000','D38EUIll1pM'],
  ['Calogero','En apesanteur','2000','jasIqn8IifQ'],
  ['Christophe Maé','On s’attache','2000','rjsG_WGzgTA'],
  ['Diam’s','La Boulette','2000','OC2R5fvJsxo'],
  // 2000s · International
  ['Beyoncé','Crazy in Love','2000','ViwtNLUqkMY'],
  ['Outkast','Hey Ya!','2000','PWgvGjAhvIw'],
  ['Rihanna','Umbrella','2000','CvBfHwUxHIk'],
  ['Shakira','Hips Don’t Lie','2000','DUT5rEU6pqM'],
  ['Usher','Yeah!','2000','GxBSyx85Kp8'],
  // 2010s · France
  ['Stromae','Papaoutai','2010','oiKj0Z_Xnjc'],
  ['Indila','Dernière danse','2010','K5KAc5CoCuk'],
  ['Louane','Avenir','2010','niyGWxVE-e4'],
  ['Vianney','Je m’en vais','2010','eLYyCFuPCX8'],
  ['Aya Nakamura','Djadja','2010','iPGgnzc34tY'],
  // 2010s · International
  ['Adele','Rolling in the Deep','2010','rYEDA3JcQqw'],
  ['Pharrell Williams','Happy','2010','ZbZSe6N_BXs'],
  ['Mark Ronson ft. Bruno Mars','Uptown Funk','2010','OPf0YbXqDm0'],
  ['Ed Sheeran','Shape of You','2010','JGwWNGJdvx8'],
  ['Luis Fonsi ft. Daddy Yankee','Despacito','2010','kJQP7kiw5Fk'],
  // 2020s · France
  ['M. Pokora','Si on disait','2020','7FXtEfZyQ_o'],
  ['Clara Luciani','Le reste','2020','c0fV4w-wLOU'],
  ['Aya Nakamura','Jolie Nana','2020','bSi8w6xJwVc'],
  ['Vianney, Zazie','Comment on fait','2020','LV2LvcWnO5g'],
  ['Slimane','Mon amour','2020','bal8oESDH7s'],
  // 2020s · International
  ['Miley Cyrus','Flowers','2020','G7KNmW9a75Y'],
  ['Dua Lipa','Levitating','2020','N000qglmmY0'],
  ['Harry Styles','As It Was','2020','H5v3kku4y6Q'],
  ['Taylor Swift','Anti-Hero','2020','b1kbLwvqugk'],
  ['Sabrina Carpenter','Espresso','2020','qZWkMoib49s'],
];

export const STARTER_SONGS = rows.map(([artist,title,decade,videoId]) => ({
  id: `yt-${videoId}`,
  artist,
  title,
  decade,
  provider: 'youtube',
  videoId,
  url: `https://www.youtube.com/watch?v=${videoId}`,
  duration: 210,
  source: 'SDS'
}));
