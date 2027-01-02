// data/clubs.js
const modDataClubs=(()=>{
const clubs = [
 {
  "id": "c0",
  "name": "PSV",
  "country": "Nederland",
  "division": 0,
  "rating": 78,
  "logo": "./logos/psv.webp"
 },
 {
  "id": "c1",
  "name": "Feyenoord",
  "country": "Nederland",
  "division": 0,
  "rating": 75,
  "logo": "./logos/feyenoord.webp"
 },
 {
  "id": "c2",
  "name": "Ajax",
  "country": "Nederland",
  "division": 0,
  "rating": 74,
  "logo": "./logos/ajax.webp"
 },
 {
  "id": "c3",
  "name": "AZ",
  "country": "Nederland",
  "division": 0,
  "rating": 72,
  "logo": "./logos/az.webp"
 },
 {
  "id": "c4",
  "name": "FC Twente",
  "country": "Nederland",
  "division": 0,
  "rating": 71,
  "logo": "./logos/fc-twente.webp"
 },
 {
  "id": "c5",
  "name": "N.E.C.",
  "country": "Nederland",
  "division": 0,
  "rating": 67,
  "logo": "./logos/n-e-c.webp"
 },
 {
  "id": "c6",
  "name": "FC Utrecht",
  "country": "Nederland",
  "division": 0,
  "rating": 66,
  "logo": "./logos/fc-utrecht.webp"
 },
 {
  "id": "c7",
  "name": "sc Heerenveen",
  "country": "Nederland",
  "division": 0,
  "rating": 66,
  "logo": "./logos/sc-heerenveen.webp"
 },
 {
  "id": "c8",
  "name": "Go Ahead Eagles",
  "country": "Nederland",
  "division": 1,
  "rating": 63,
  "logo": "./logos/go-ahead-eagles.webp"
 },
 {
  "id": "c9",
  "name": "Sparta Rotterdam",
  "country": "Nederland",
  "division": 1,
  "rating": 62,
  "logo": "./logos/sparta-rotterdam.webp"
 },
 {
  "id": "c10",
  "name": "FC Groningen",
  "country": "Nederland",
  "division": 1,
  "rating": 62,
  "logo": "./logos/fc-groningen.webp"
 },
 {
  "id": "c11",
  "name": "Fortuna Sittard",
  "country": "Nederland",
  "division": 1,
  "rating": 62,
  "logo": "./logos/fortuna-sittard.webp"
 },
 {
  "id": "c12",
  "name": "PEC Zwolle",
  "country": "Nederland",
  "division": 1,
  "rating": 60,
  "logo": "./logos/pec-zwolle.webp"
 },
 {
  "id": "c13",
  "name": "Heracles Almelo",
  "country": "Nederland",
  "division": 1,
  "rating": 60,
  "logo": "./logos/heracles-almelo.webp"
 },
 {
  "id": "c14",
  "name": "Excelsior",
  "country": "Nederland",
  "division": 1,
  "rating": 59,
  "logo": "./logos/excelsior.webp"
 },
 {
  "id": "c15",
  "name": "SC Cambuur",
  "country": "Nederland",
  "division": 1,
  "rating": 58,
  "logo": "./logos/sc-cambuur.webp"
 },
 {
  "id": "c16",
  "name": "ADO Den Haag",
  "country": "Nederland",
  "division": 2,
  "rating": 58,
  "logo": "./logos/ado-den-haag.webp"
 },
 {
  "id": "c17",
  "name": "NAC Breda",
  "country": "Nederland",
  "division": 2,
  "rating": 57,
  "logo": "./logos/nac-breda.webp"
 },
 {
  "id": "c18",
  "name": "Telstar",
  "country": "Nederland",
  "division": 2,
  "rating": 57,
  "logo": "./logos/telstar.webp"
 },
 {
  "id": "c19",
  "name": "FC Volendam",
  "country": "Nederland",
  "division": 2,
  "rating": 55,
  "logo": "./logos/fc-volendam.webp"
 },
 {
  "id": "c20",
  "name": "Almere City",
  "country": "Nederland",
  "division": 2,
  "rating": 54,
  "logo": "./logos/almere-city.webp"
 },
 {
  "id": "c21",
  "name": "RKC Waalwijk",
  "country": "Nederland",
  "division": 2,
  "rating": 54,
  "logo": "./logos/rkc-waalwijk.webp"
 },
 {
  "id": "c22",
  "name": "Willem II",
  "country": "Nederland",
  "division": 2,
  "rating": 53,
  "logo": "./logos/willem-ii.webp"
 },
 {
  "id": "c23",
  "name": "Roda JC Kerkrade",
  "country": "Nederland",
  "division": 2,
  "rating": 51,
  "logo": "./logos/roda-jc.webp"
 },
 {
  "id": "c24",
  "name": "De Graafschap",
  "country": "Nederland",
  "division": 3,
  "rating": 50,
  "logo": "./logos/de-graafschap.webp"
 },
 {
  "id": "c25",
  "name": "FC Emmen",
  "country": "Nederland",
  "division": 3,
  "rating": 49,
  "logo": "./logos/fc-emmen.webp"
 },
 {
  "id": "c26",
  "name": "Vitesse",
  "country": "Nederland",
  "division": 3,
  "rating": 49,
  "logo": "./logos/vitesse.webp"
 },
 {
  "id": "c27",
  "name": "FC Den Bosch",
  "country": "Nederland",
  "division": 3,
  "rating": 49,
  "logo": "./logos/fc-den-bosch.webp"
 },
 {
  "id": "c28",
  "name": "VVV-Venlo",
  "country": "Nederland",
  "division": 3,
  "rating": 48,
  "logo": "./logos/vvv-venlo.webp"
 },
 {
  "id": "c29",
  "name": "FC Dordrecht",
  "country": "Nederland",
  "division": 3,
  "rating": 46,
  "logo": "./logos/fc-dordrecht.webp"
 },
 {
  "id": "c30",
  "name": "TOP Oss",
  "country": "Nederland",
  "division": 3,
  "rating": 46,
  "logo": "./logos/top-oss.webp"
 },
 {
  "id": "c31",
  "name": "FC Eindhoven",
  "country": "Nederland",
  "division": 3,
  "rating": 45,
  "logo": "./logos/fc-eindhoven.webp"
 },
 {
  "id": "c32",
  "name": "MVV Maastricht",
  "country": "Nederland",
  "division": 4,
  "rating": 45,
  "logo": "./logos/mvv-maastricht.webp"
 },
 {
  "id": "c33",
  "name": "Helmond Sport",
  "country": "Nederland",
  "division": 4,
  "rating": 44,
  "logo": "./logos/helmond-sport.webp"
 },
 {
  "id": "c34",
  "name": "Arsenal",
  "country": "Engeland",
  "division": 0,
  "rating": 95,
  "logo": "./logos/arsenal.webp"
 },
 {
  "id": "c35",
  "name": "Manchester City",
  "country": "Engeland",
  "division": 0,
  "rating": 91,
  "logo": "./logos/manchester-city.webp"
 },
 {
  "id": "c36",
  "name": "Liverpool",
  "country": "Engeland",
  "division": 0,
  "rating": 89,
  "logo": "./logos/liverpool.webp"
 },
 {
  "id": "c37",
  "name": "Chelsea",
  "country": "Engeland",
  "division": 0,
  "rating": 84,
  "logo": "./logos/chelsea.webp"
 },
 {
  "id": "c38",
  "name": "Aston Villa",
  "country": "Engeland",
  "division": 0,
  "rating": 84,
  "logo": "./logos/aston-villa.webp"
 },
 {
  "id": "c39",
  "name": "Manchester United",
  "country": "Engeland",
  "division": 0,
  "rating": 83,
  "logo": "./logos/manchester-united.webp"
 },
 {
  "id": "c40",
  "name": "Tottenham",
  "country": "Engeland",
  "division": 0,
  "rating": 83,
  "logo": "./logos/tottenham.webp"
 },
 {
  "id": "c41",
  "name": "Newcastle United",
  "country": "Engeland",
  "division": 0,
  "rating": 83,
  "logo": "./logos/newcastle-united.webp"
 },
 {
  "id": "c42",
  "name": "Brighton",
  "country": "Engeland",
  "division": 1,
  "rating": 83,
  "logo": "./logos/brighton.webp"
 },
 {
  "id": "c43",
  "name": "Bournemouth",
  "country": "Engeland",
  "division": 1,
  "rating": 83,
  "logo": "./logos/bournemouth.webp"
 },
 {
  "id": "c44",
  "name": "Brentford",
  "country": "Engeland",
  "division": 1,
  "rating": 81,
  "logo": "./logos/brentford.webp"
 },
 {
  "id": "c45",
  "name": "Everton",
  "country": "Engeland",
  "division": 1,
  "rating": 80,
  "logo": "./logos/everton.webp"
 },
 {
  "id": "c46",
  "name": "Crystal Palace",
  "country": "Engeland",
  "division": 1,
  "rating": 80,
  "logo": "./logos/crystal-palace.webp"
 },
 {
  "id": "c47",
  "name": "Nottingham Forest",
  "country": "Engeland",
  "division": 1,
  "rating": 79,
  "logo": "./logos/nottingham-forest.webp"
 },
 {
  "id": "c48",
  "name": "Leeds United",
  "country": "Engeland",
  "division": 1,
  "rating": 79,
  "logo": "./logos/leeds-united.webp"
 },
 {
  "id": "c49",
  "name": "Fulham",
  "country": "Engeland",
  "division": 1,
  "rating": 78,
  "logo": "./logos/fulham.webp"
 },
 {
  "id": "c50",
  "name": "West Ham",
  "country": "Engeland",
  "division": 2,
  "rating": 75,
  "logo": "./logos/west-ham.webp"
 },
 {
  "id": "c51",
  "name": "Wolves",
  "country": "Engeland",
  "division": 2,
  "rating": 74,
  "logo": "./logos/wolves.webp"
 },
 {
  "id": "c52",
  "name": "Sunderland",
  "country": "Engeland",
  "division": 2,
  "rating": 74,
  "logo": "./logos/sunderland.webp"
 },
 {
  "id": "c53",
  "name": "Coventry City",
  "country": "Engeland",
  "division": 2,
  "rating": 71,
  "logo": "./logos/coventry-city.webp"
 },
 {
  "id": "c54",
  "name": "Southampton",
  "country": "Engeland",
  "division": 2,
  "rating": 70,
  "logo": "./logos/southampton.webp"
 },
 {
  "id": "c55",
  "name": "Burnley",
  "country": "Engeland",
  "division": 3,
  "rating": 67,
  "logo": "./logos/burnley.webp"
 },
 {
  "id": "c56",
  "name": "Middlesbrough",
  "country": "Engeland",
  "division": 2,
  "rating": 67,
  "logo": "./logos/middlesbrough.webp"
 },
 {
  "id": "c57",
  "name": "West Brom",
  "country": "Engeland",
  "division": 3,
  "rating": 65,
  "logo": "./logos/west-brom.webp"
 },
 {
  "id": "c58",
  "name": "Sheffield United",
  "country": "Engeland",
  "division": 3,
  "rating": 64,
  "logo": "./logos/sheffield-united.webp"
 },
 {
  "id": "c59",
  "name": "Norwich City",
  "country": "Engeland",
  "division": 3,
  "rating": 64,
  "logo": "./logos/norwich-city.webp"
 },
 {
  "id": "c60",
  "name": "Stoke City",
  "country": "Engeland",
  "division": 3,
  "rating": 64,
  "logo": "./logos/stoke-city.webp"
 },
 {
  "id": "c61",
  "name": "Portsmouth",
  "country": "Engeland",
  "division": 3,
  "rating": 63,
  "logo": "./logos/portsmouth.webp"
 },
 {
  "id": "c62",
  "name": "Leicester City",
  "country": "Engeland",
  "division": 3,
  "rating": 62,
  "logo": "./logos/leicester-city.webp"
 },
 {
  "id": "c63",
  "name": "Bristol City",
  "country": "Engeland",
  "division": 3,
  "rating": 62,
  "logo": "./logos/bristol-city.webp"
 },
 {
  "id": "c64",
  "name": "Derby County",
  "country": "Engeland",
  "division": 4,
  "rating": 61,
  "logo": "./logos/derby-county.webp"
 },
 {
  "id": "c65",
  "name": "Watford",
  "country": "Engeland",
  "division": 4,
  "rating": 60,
  "logo": "./logos/watford.webp"
 },
 {
  "id": "c900066",
  "name": "Ipswich Town",
  "scoreName": "Ipswich",
  "abbr": "IPS",
  "country": "Engeland",
  "division": 2,
  "rating": 69,
  "logo": "./logos/ipswich-town.webp"
 },
 {
  "id": "c900067",
  "name": "Hull City",
  "scoreName": "Hull",
  "abbr": "HUL",
  "country": "Engeland",
  "division": 2,
  "rating": 69,
  "logo": "./logos/hull-city.webp"
 },
 {
  "id": "c68",
  "name": "Bayern München",
  "country": "Duitsland",
  "division": 0,
  "rating": 94,
  "logo": "./logos/bayern-munchen.webp"
 },
 {
  "id": "c69",
  "name": "Borussia Dortmund",
  "country": "Duitsland",
  "division": 0,
  "rating": 85,
  "logo": "./logos/borussia-dortmund.webp"
 },
 {
  "id": "c70",
  "name": "Bayer Leverkusen",
  "country": "Duitsland",
  "division": 0,
  "rating": 83,
  "logo": "./logos/bayer-leverkusen.webp"
 },
 {
  "id": "c71",
  "name": "RB Leipzig",
  "country": "Duitsland",
  "division": 0,
  "rating": 82,
  "logo": "./logos/rb-leipzig.webp"
 },
 {
  "id": "c72",
  "name": "VfB Stuttgart",
  "country": "Duitsland",
  "division": 0,
  "rating": 80,
  "logo": "./logos/vfb-stuttgart.webp"
 },
 {
  "id": "c73",
  "name": "Freiburg",
  "country": "Duitsland",
  "division": 0,
  "rating": 79,
  "logo": "./logos/freiburg.webp"
 },
 {
  "id": "c74",
  "name": "Eintracht Frankfurt",
  "country": "Duitsland",
  "division": 0,
  "rating": 78,
  "logo": "./logos/eintracht-frankfurt.webp"
 },
 {
  "id": "c75",
  "name": "Hoffenheim",
  "country": "Duitsland",
  "division": 0,
  "rating": 75,
  "logo": "./logos/hoffenheim.webp"
 },
 {
  "id": "c76",
  "name": "Werder Bremen",
  "country": "Duitsland",
  "division": 1,
  "rating": 74,
  "logo": "./logos/werder-bremen.webp"
 },
 {
  "id": "c77",
  "name": "Mainz 05",
  "country": "Duitsland",
  "division": 1,
  "rating": 73,
  "logo": "./logos/mainz-05.webp"
 },
 {
  "id": "c78",
  "name": "Borussia Mönchengladbach",
  "country": "Duitsland",
  "division": 1,
  "rating": 72,
  "logo": "./logos/borussia-monchengladbach.webp"
 },
 {
  "id": "c79",
  "name": "Augsburg",
  "country": "Duitsland",
  "division": 1,
  "rating": 72,
  "logo": "./logos/augsburg.webp"
 },
 {
  "id": "c80",
  "name": "Wolfsburg",
  "country": "Duitsland",
  "division": 1,
  "rating": 71,
  "logo": "./logos/wolfsburg.webp"
 },
 {
  "id": "c81",
  "name": "Union Berlin",
  "country": "Duitsland",
  "division": 1,
  "rating": 71,
  "logo": "./logos/union-berlin.webp"
 },
 {
  "id": "c82",
  "name": "1. FC Köln",
  "country": "Duitsland",
  "division": 1,
  "rating": 70,
  "logo": "./logos/1-fc-koln.webp"
 },
 {
  "id": "c83",
  "name": "Hamburger SV",
  "country": "Duitsland",
  "division": 1,
  "rating": 70,
  "logo": "./logos/hamburger-sv.webp"
 },
 {
  "id": "c84",
  "name": "Hertha BSC",
  "country": "Duitsland",
  "division": 2,
  "rating": 69,
  "logo": "./logos/hertha-bsc.webp"
 },
 {
  "id": "c85",
  "name": "Paderborn",
  "country": "Duitsland",
  "division": 2,
  "rating": 69,
  "logo": "./logos/paderborn.webp"
 },
 {
  "id": "c86",
  "name": "Elversberg",
  "country": "Duitsland",
  "division": 2,
  "rating": 69,
  "logo": "./logos/elversberg.webp"
 },
 {
  "id": "c87",
  "name": "Schalke 04",
  "country": "Duitsland",
  "division": 2,
  "rating": 67,
  "logo": "./logos/schalke-04.webp"
 },
 {
  "id": "c88",
  "name": "Kaiserslautern",
  "country": "Duitsland",
  "division": 2,
  "rating": 66,
  "logo": "./logos/kaiserslautern.webp"
 },
 {
  "id": "c89",
  "name": "St. Pauli",
  "country": "Duitsland",
  "division": 2,
  "rating": 66,
  "logo": "./logos/st-pauli.webp"
 },
 {
  "id": "c90",
  "name": "Hannover 96",
  "country": "Duitsland",
  "division": 2,
  "rating": 65,
  "logo": "./logos/hannover-96.webp"
 },
 {
  "id": "c91",
  "name": "Nürnberg",
  "country": "Duitsland",
  "division": 2,
  "rating": 65,
  "logo": "./logos/nurnberg.webp"
 },
 {
  "id": "c92",
  "name": "Bochum",
  "country": "Duitsland",
  "division": 3,
  "rating": 65,
  "logo": "./logos/bochum.webp"
 },
 {
  "id": "c93",
  "name": "Darmstadt",
  "country": "Duitsland",
  "division": 3,
  "rating": 64,
  "logo": "./logos/darmstadt.webp"
 },
 {
  "id": "c94",
  "name": "Holstein Kiel",
  "country": "Duitsland",
  "division": 3,
  "rating": 64,
  "logo": "./logos/holstein-kiel.webp"
 },
 {
  "id": "c95",
  "name": "Magdeburg",
  "country": "Duitsland",
  "division": 3,
  "rating": 64,
  "logo": "./logos/magdeburg.webp"
 },
 {
  "id": "c96",
  "name": "Karlsruher SC",
  "country": "Duitsland",
  "division": 3,
  "rating": 63,
  "logo": "./logos/karlsruher-sc.webp"
 },
 {
  "id": "c97",
  "name": "Arminia Bielefeld",
  "country": "Duitsland",
  "division": 3,
  "rating": 63,
  "logo": "./logos/arminia-bielefeld.webp"
 },
 {
  "id": "c98",
  "name": "Dynamo Dresden",
  "country": "Duitsland",
  "division": 3,
  "rating": 61,
  "logo": "./logos/dynamo-dresden.webp"
 },
 {
  "id": "c99",
  "name": "Fortuna Düsseldorf",
  "country": "Duitsland",
  "division": 3,
  "rating": 60,
  "logo": "./logos/fortuna-dusseldorf.webp"
 },
 {
  "id": "c100",
  "name": "Greuther Fürth",
  "country": "Duitsland",
  "division": 4,
  "rating": 60,
  "logo": "./logos/greuther-furth.webp"
 },
 {
  "id": "c101",
  "name": "Preußen Münster",
  "country": "Duitsland",
  "division": 4,
  "rating": 57,
  "logo": "./logos/preussen-munster.webp"
 },
 {
  "id": "c102",
  "name": "FC Barcelona",
  "country": "Spanje",
  "division": 0,
  "rating": 94,
  "logo": "./logos/fc-barcelona.webp"
 },
 {
  "id": "c103",
  "name": "Real Madrid",
  "country": "Spanje",
  "division": 0,
  "rating": 93,
  "logo": "./logos/real-madrid.webp"
 },
 {
  "id": "c104",
  "name": "Atlético Madrid",
  "country": "Spanje",
  "division": 0,
  "rating": 87,
  "logo": "./logos/atletico-madrid.webp"
 },
 {
  "id": "c105",
  "name": "Real Betis",
  "country": "Spanje",
  "division": 0,
  "rating": 81,
  "logo": "./logos/real-betis.webp"
 },
 {
  "id": "c106",
  "name": "Villarreal",
  "country": "Spanje",
  "division": 0,
  "rating": 79,
  "logo": "./logos/villarreal.webp"
 },
 {
  "id": "c107",
  "name": "Athletic Bilbao",
  "country": "Spanje",
  "division": 0,
  "rating": 78,
  "logo": "./logos/athletic-bilbao.webp"
 },
 {
  "id": "c108",
  "name": "Real Sociedad",
  "country": "Spanje",
  "division": 0,
  "rating": 78,
  "logo": "./logos/real-sociedad.webp"
 },
 {
  "id": "c109",
  "name": "Valencia",
  "country": "Spanje",
  "division": 0,
  "rating": 75,
  "logo": "./logos/valencia.webp"
 },
 {
  "id": "c110",
  "name": "Celta Vigo",
  "country": "Spanje",
  "division": 1,
  "rating": 75,
  "logo": "./logos/celta-vigo.webp"
 },
 {
  "id": "c111",
  "name": "Rayo Vallecano",
  "country": "Spanje",
  "division": 1,
  "rating": 75,
  "logo": "./logos/rayo-vallecano.webp"
 },
 {
  "id": "c112",
  "name": "Sevilla",
  "country": "Spanje",
  "division": 1,
  "rating": 74,
  "logo": "./logos/sevilla.webp"
 },
 {
  "id": "c113",
  "name": "Alavés",
  "country": "Spanje",
  "division": 1,
  "rating": 74,
  "logo": "./logos/alaves.webp"
 },
 {
  "id": "c114",
  "name": "Osasuna",
  "country": "Spanje",
  "division": 1,
  "rating": 73,
  "logo": "./logos/osasuna.webp"
 },
 {
  "id": "c115",
  "name": "Espanyol",
  "country": "Spanje",
  "division": 1,
  "rating": 73,
  "logo": "./logos/espanyol.webp"
 },
 {
  "id": "c116",
  "name": "Mallorca",
  "country": "Spanje",
  "division": 1,
  "rating": 73,
  "logo": "./logos/mallorca.webp"
 },
 {
  "id": "c117",
  "name": "Girona",
  "country": "Spanje",
  "division": 1,
  "rating": 72,
  "logo": "./logos/girona.webp"
 },
 {
  "id": "c118",
  "name": "Levante",
  "country": "Spanje",
  "division": 2,
  "rating": 72,
  "logo": "./logos/levante.webp"
 },
 {
  "id": "c119",
  "name": "Elche",
  "country": "Spanje",
  "division": 2,
  "rating": 72,
  "logo": "./logos/elche.webp"
 },
 {
  "id": "c120",
  "name": "Getafe",
  "country": "Spanje",
  "division": 2,
  "rating": 71,
  "logo": "./logos/getafe.webp"
 },
 {
  "id": "c121",
  "name": "Almería",
  "country": "Spanje",
  "division": 2,
  "rating": 71,
  "logo": "./logos/almeria.webp"
 },
 {
  "id": "c122",
  "name": "Racing Santander",
  "country": "Spanje",
  "division": 2,
  "rating": 70,
  "logo": "./logos/racing-santander.webp"
 },
 {
  "id": "c123",
  "name": "Las Palmas",
  "country": "Spanje",
  "division": 2,
  "rating": 69,
  "logo": "./logos/las-palmas.webp"
 },
 {
  "id": "c124",
  "name": "Eibar",
  "country": "Spanje",
  "division": 2,
  "rating": 67,
  "logo": "./logos/eibar.webp"
 },
 {
  "id": "c125",
  "name": "Real Oviedo",
  "country": "Spanje",
  "division": 3,
  "rating": 67,
  "logo": "./logos/real-oviedo.webp"
 },
 {
  "id": "c126",
  "name": "Granada",
  "country": "Spanje",
  "division": 3,
  "rating": 66,
  "logo": "./logos/granada.webp"
 },
 {
  "id": "c127",
  "name": "Málaga",
  "country": "Spanje",
  "division": 3,
  "rating": 66,
  "logo": "./logos/malaga.webp"
 },
 {
  "id": "c128",
  "name": "Leganés",
  "country": "Spanje",
  "division": 3,
  "rating": 65,
  "logo": "./logos/leganes.webp"
 },
 {
  "id": "c129",
  "name": "Sporting Gijón",
  "country": "Spanje",
  "division": 3,
  "rating": 65,
  "logo": "./logos/sporting-gijon.webp"
 },
 {
  "id": "c130",
  "name": "Valladolid",
  "country": "Spanje",
  "division": 3,
  "rating": 63,
  "logo": "./logos/valladolid.webp"
 },
 {
  "id": "c131",
  "name": "Cádiz",
  "country": "Spanje",
  "division": 3,
  "rating": 63,
  "logo": "./logos/cadiz.webp"
 },
 {
  "id": "c132",
  "name": "Tenerife",
  "country": "Spanje",
  "division": 3,
  "rating": 63,
  "logo": "./logos/tenerife.webp"
 },
 {
  "id": "c900133",
  "name": "Deportivo La Coruña",
  "scoreName": "Deportivo",
  "abbr": "DEP",
  "country": "Spanje",
  "division": 2,
  "rating": 70,
  "logo": "./logos/deportivo-la-coruna.webp"
 },
 {
  "id": "c134",
  "name": "Huesca",
  "country": "Spanje",
  "division": 4,
  "rating": 61,
  "logo": "./logos/huesca.webp"
 },
 {
  "id": "c135",
  "name": "Zaragoza",
  "country": "Spanje",
  "division": 4,
  "rating": 59,
  "logo": "./logos/zaragoza.webp"
 },
 {
  "id": "c136",
  "name": "Inter",
  "country": "Italië",
  "division": 0,
  "rating": 87,
  "logo": "./logos/inter.webp"
 },
 {
  "id": "c137",
  "name": "Roma",
  "country": "Italië",
  "division": 0,
  "rating": 84,
  "logo": "./logos/roma.webp"
 },
 {
  "id": "c138",
  "name": "AC Milan",
  "country": "Italië",
  "division": 0,
  "rating": 82,
  "logo": "./logos/ac-milan.webp"
 },
 {
  "id": "c139",
  "name": "Juventus",
  "country": "Italië",
  "division": 0,
  "rating": 82,
  "logo": "./logos/juventus.webp"
 },
 {
  "id": "c140",
  "name": "Napoli",
  "country": "Italië",
  "division": 0,
  "rating": 82,
  "logo": "./logos/napoli.webp"
 },
 {
  "id": "c141",
  "name": "Como",
  "country": "Italië",
  "division": 0,
  "rating": 82,
  "logo": "./logos/como.webp"
 },
 {
  "id": "c142",
  "name": "Lazio",
  "country": "Italië",
  "division": 0,
  "rating": 81,
  "logo": "./logos/lazio.webp"
 },
 {
  "id": "c143",
  "name": "Atalanta",
  "country": "Italië",
  "division": 0,
  "rating": 80,
  "logo": "./logos/atalanta.webp"
 },
 {
  "id": "c144",
  "name": "Bologna",
  "country": "Italië",
  "division": 1,
  "rating": 79,
  "logo": "./logos/bologna.webp"
 },
 {
  "id": "c145",
  "name": "Fiorentina",
  "country": "Italië",
  "division": 1,
  "rating": 76,
  "logo": "./logos/fiorentina.webp"
 },
 {
  "id": "c146",
  "name": "Torino",
  "country": "Italië",
  "division": 1,
  "rating": 72,
  "logo": "./logos/torino.webp"
 },
 {
  "id": "c147",
  "name": "Genoa",
  "country": "Italië",
  "division": 1,
  "rating": 72,
  "logo": "./logos/genoa.webp"
 },
 {
  "id": "c148",
  "name": "Udinese",
  "country": "Italië",
  "division": 1,
  "rating": 70,
  "logo": "./logos/udinese.webp"
 },
 {
  "id": "c149",
  "name": "Cagliari",
  "country": "Italië",
  "division": 1,
  "rating": 70,
  "logo": "./logos/cagliari.webp"
 },
 {
  "id": "c150",
  "name": "Frosinone",
  "country": "Italië",
  "division": 1,
  "rating": 70,
  "logo": "./logos/frosinone.webp"
 },
 {
  "id": "c151",
  "name": "Parma",
  "country": "Italië",
  "division": 1,
  "rating": 69,
  "logo": "./logos/parma.webp"
 },
 {
  "id": "c152",
  "name": "Sassuolo",
  "country": "Italië",
  "division": 2,
  "rating": 69,
  "logo": "./logos/sassuolo.webp"
 },
 {
  "id": "c153",
  "name": "Lecce",
  "country": "Italië",
  "division": 2,
  "rating": 68,
  "logo": "./logos/lecce.webp"
 },
 {
  "id": "c154",
  "name": "Venezia",
  "country": "Italië",
  "division": 2,
  "rating": 68,
  "logo": "./logos/venezia.webp"
 },
 {
  "id": "c155",
  "name": "Monza",
  "country": "Italië",
  "division": 2,
  "rating": 68,
  "logo": "./logos/monza.webp"
 },
 {
  "id": "c156",
  "name": "Palermo",
  "country": "Italië",
  "division": 2,
  "rating": 66,
  "logo": "./logos/palermo.webp"
 },
 {
  "id": "c157",
  "name": "Cremonese",
  "country": "Italië",
  "division": 2,
  "rating": 66,
  "logo": "./logos/cremonese.webp"
 },
 {
  "id": "c158",
  "name": "Verona",
  "country": "Italië",
  "division": 2,
  "rating": 65,
  "logo": "./logos/verona.webp"
 },
 {
  "id": "c159",
  "name": "Pisa",
  "country": "Italië",
  "division": 2,
  "rating": 65,
  "logo": "./logos/pisa.webp"
 },
 {
  "id": "c160",
  "name": "Modena",
  "country": "Italië",
  "division": 3,
  "rating": 63,
  "logo": "./logos/modena.webp"
 },
 {
  "id": "c161",
  "name": "Catanzaro",
  "country": "Italië",
  "division": 3,
  "rating": 61,
  "logo": "./logos/catanzaro.webp"
 },
 {
  "id": "c162",
  "name": "Empoli",
  "country": "Italië",
  "division": 3,
  "rating": 60,
  "logo": "./logos/empoli.webp"
 },
 {
  "id": "c163",
  "name": "Cesena",
  "country": "Italië",
  "division": 3,
  "rating": 60,
  "logo": "./logos/cesena.webp"
 },
 {
  "id": "c164",
  "name": "Juve Stabia",
  "country": "Italië",
  "division": 3,
  "rating": 60,
  "logo": "./logos/juve-stabia.webp"
 },
 {
  "id": "c165",
  "name": "Spezia",
  "country": "Italië",
  "division": 3,
  "rating": 59,
  "logo": "./logos/spezia.webp"
 },
 {
  "id": "c166",
  "name": "Sampdoria",
  "country": "Italië",
  "division": 3,
  "rating": 58,
  "logo": "./logos/sampdoria.webp"
 },
 {
  "id": "c167",
  "name": "Bari",
  "country": "Italië",
  "division": 3,
  "rating": 58,
  "logo": "./logos/bari.webp"
 },
 {
  "id": "c168",
  "name": "Carrarese",
  "country": "Italië",
  "division": 4,
  "rating": 58,
  "logo": "./logos/carrarese.webp"
 },
 {
  "id": "c169",
  "name": "Brescia",
  "country": "Italië",
  "division": 4,
  "rating": 52,
  "logo": "./logos/brescia.webp"
 },
 {
  "id": "c170",
  "name": "Paris Saint-Germain",
  "country": "Frankrijk",
  "division": 0,
  "rating": 96,
  "logo": "./logos/paris-saint-germain.webp"
 },
 {
  "id": "c171",
  "name": "Marseille",
  "country": "Frankrijk",
  "division": 0,
  "rating": 78,
  "logo": "./logos/marseille.webp"
 },
 {
  "id": "c172",
  "name": "Monaco",
  "country": "Frankrijk",
  "division": 0,
  "rating": 78,
  "logo": "./logos/monaco.webp"
 },
 {
  "id": "c173",
  "name": "Lyon",
  "country": "Frankrijk",
  "division": 0,
  "rating": 78,
  "logo": "./logos/lyon.webp"
 },
 {
  "id": "c174",
  "name": "Lille",
  "country": "Frankrijk",
  "division": 0,
  "rating": 78,
  "logo": "./logos/lille.webp"
 },
 {
  "id": "c175",
  "name": "Lens",
  "country": "Frankrijk",
  "division": 0,
  "rating": 75,
  "logo": "./logos/lens.webp"
 },
 {
  "id": "c176",
  "name": "Rennes",
  "country": "Frankrijk",
  "division": 0,
  "rating": 75,
  "logo": "./logos/rennes.webp"
 },
 {
  "id": "c177",
  "name": "Strasbourg",
  "country": "Frankrijk",
  "division": 0,
  "rating": 75,
  "logo": "./logos/strasbourg.webp"
 },
 {
  "id": "c178",
  "name": "Brest",
  "country": "Frankrijk",
  "division": 1,
  "rating": 73,
  "logo": "./logos/brest.webp"
 },
 {
  "id": "c179",
  "name": "Nice",
  "country": "Frankrijk",
  "division": 1,
  "rating": 72,
  "logo": "./logos/nice.webp"
 },
 {
  "id": "c180",
  "name": "Toulouse",
  "country": "Frankrijk",
  "division": 1,
  "rating": 72,
  "logo": "./logos/toulouse.webp"
 },
 {
  "id": "c181",
  "name": "Paris FC",
  "country": "Frankrijk",
  "division": 1,
  "rating": 72,
  "logo": "./logos/paris-fc.webp"
 },
 {
  "id": "c182",
  "name": "Lorient",
  "country": "Frankrijk",
  "division": 1,
  "rating": 70,
  "logo": "./logos/lorient.webp"
 },
 {
  "id": "c183",
  "name": "Auxerre",
  "country": "Frankrijk",
  "division": 1,
  "rating": 69,
  "logo": "./logos/auxerre.webp"
 },
 {
  "id": "c184",
  "name": "Reims",
  "country": "Frankrijk",
  "division": 1,
  "rating": 66,
  "logo": "./logos/reims.webp"
 },
 {
  "id": "c185",
  "name": "Saint-Étienne",
  "country": "Frankrijk",
  "division": 1,
  "rating": 66,
  "logo": "./logos/saint-etienne.webp"
 },
 {
  "id": "c186",
  "name": "Troyes",
  "country": "Frankrijk",
  "division": 2,
  "rating": 66,
  "logo": "./logos/troyes.webp"
 },
 {
  "id": "c187",
  "name": "Nantes",
  "country": "Frankrijk",
  "division": 2,
  "rating": 65,
  "logo": "./logos/nantes.webp"
 },
 {
  "id": "c188",
  "name": "Le Havre",
  "country": "Frankrijk",
  "division": 2,
  "rating": 65,
  "logo": "./logos/le-havre.webp"
 },
 {
  "id": "c189",
  "name": "Montpellier",
  "country": "Frankrijk",
  "division": 2,
  "rating": 64,
  "logo": "./logos/montpellier.webp"
 },
 {
  "id": "c190",
  "name": "Metz",
  "country": "Frankrijk",
  "division": 2,
  "rating": 64,
  "logo": "./logos/metz.webp"
 },
 {
  "id": "c191",
  "name": "Annecy",
  "country": "Frankrijk",
  "division": 2,
  "rating": 62,
  "logo": "./logos/annecy.webp"
 },
 {
  "id": "c192",
  "name": "Rodez",
  "country": "Frankrijk",
  "division": 2,
  "rating": 61,
  "logo": "./logos/rodez.webp"
 },
 {
  "id": "c193",
  "name": "Dunkerque",
  "country": "Frankrijk",
  "division": 2,
  "rating": 61,
  "logo": "./logos/dunkerque.webp"
 },
 {
  "id": "c194",
  "name": "Bordeaux",
  "country": "Frankrijk",
  "division": 3,
  "rating": 60,
  "logo": "./logos/bordeaux.webp"
 },
 {
  "id": "c195",
  "name": "Guingamp",
  "country": "Frankrijk",
  "division": 3,
  "rating": 60,
  "logo": "./logos/guingamp.webp"
 },
 {
  "id": "c196",
  "name": "Dijon",
  "country": "Frankrijk",
  "division": 3,
  "rating": 59,
  "logo": "./logos/dijon.webp"
 },
 {
  "id": "c197",
  "name": "Pau",
  "country": "Frankrijk",
  "division": 3,
  "rating": 59,
  "logo": "./logos/pau.webp"
 },
 {
  "id": "c198",
  "name": "Clermont",
  "country": "Frankrijk",
  "division": 3,
  "rating": 58,
  "logo": "./logos/clermont.webp"
 },
 {
  "id": "c199",
  "name": "Grenoble",
  "country": "Frankrijk",
  "division": 3,
  "rating": 58,
  "logo": "./logos/grenoble.webp"
 },
 {
  "id": "c200",
  "name": "Laval",
  "country": "Frankrijk",
  "division": 3,
  "rating": 58,
  "logo": "./logos/laval.webp"
 },
 {
  "id": "c201",
  "name": "Amiens",
  "country": "Frankrijk",
  "division": 3,
  "rating": 57,
  "logo": "./logos/amiens.webp"
 },
 {
  "id": "c202",
  "name": "Bastia",
  "country": "Frankrijk",
  "division": 4,
  "rating": 56,
  "logo": "./logos/bastia.webp"
 },
 {
  "id": "c203",
  "name": "Caen",
  "country": "Frankrijk",
  "division": 4,
  "rating": 54,
  "logo": "./logos/caen.webp"
 },
 {
  "id": "c204",
  "name": "Union SG",
  "country": "België",
  "division": 0,
  "rating": 81,
  "logo": "./logos/union-sg.webp"
 },
 {
  "id": "c205",
  "name": "Club Brugge",
  "country": "België",
  "division": 0,
  "rating": 80,
  "logo": "./logos/club-brugge.webp"
 },
 {
  "id": "c206",
  "name": "Anderlecht",
  "country": "België",
  "division": 0,
  "rating": 72,
  "logo": "./logos/anderlecht.webp"
 },
 {
  "id": "c207",
  "name": "Genk",
  "country": "België",
  "division": 0,
  "rating": 72,
  "logo": "./logos/genk.webp"
 },
 {
  "id": "c208",
  "name": "Gent",
  "country": "België",
  "division": 0,
  "rating": 69,
  "logo": "./logos/gent.webp"
 },
 {
  "id": "c209",
  "name": "Charleroi",
  "country": "België",
  "division": 0,
  "rating": 68,
  "logo": "./logos/charleroi.webp"
 },
 {
  "id": "c210",
  "name": "Sint-Truiden",
  "country": "België",
  "division": 0,
  "rating": 68,
  "logo": "./logos/sint-truiden.webp"
 },
 {
  "id": "c211",
  "name": "Antwerp",
  "country": "België",
  "division": 0,
  "rating": 65,
  "logo": "./logos/antwerp.webp"
 },
 {
  "id": "c212",
  "name": "Standard",
  "country": "België",
  "division": 1,
  "rating": 65,
  "logo": "./logos/standard.webp"
 },
 {
  "id": "c213",
  "name": "Mechelen",
  "country": "België",
  "division": 1,
  "rating": 65,
  "logo": "./logos/mechelen.webp"
 },
 {
  "id": "c214",
  "name": "Westerlo",
  "country": "België",
  "division": 1,
  "rating": 65,
  "logo": "./logos/westerlo.webp"
 },
 {
  "id": "c215",
  "name": "Cercle Brugge",
  "country": "België",
  "division": 1,
  "rating": 63,
  "logo": "./logos/cercle-brugge.webp"
 },
 {
  "id": "c216",
  "name": "Zulte Waregem",
  "country": "België",
  "division": 1,
  "rating": 63,
  "logo": "./logos/zulte-waregem.webp"
 },
 {
  "id": "c217",
  "name": "OH Leuven",
  "country": "België",
  "division": 1,
  "rating": 62,
  "logo": "./logos/oh-leuven.webp"
 },
 {
  "id": "c218",
  "name": "Beveren",
  "country": "België",
  "division": 1,
  "rating": 62,
  "logo": "./logos/beveren.webp"
 },
 {
  "id": "c219",
  "name": "Beerschot",
  "country": "België",
  "division": 1,
  "rating": 60,
  "logo": "./logos/beerschot.webp"
 },
 {
  "id": "c220",
  "name": "La Louvière",
  "country": "België",
  "division": 2,
  "rating": 59,
  "logo": "./logos/la-louviere.webp"
 },
 {
  "id": "c221",
  "name": "Kortrijk",
  "country": "België",
  "division": 2,
  "rating": 58,
  "logo": "./logos/kortrijk.webp"
 },
 {
  "id": "c222",
  "name": "Lommel",
  "country": "België",
  "division": 2,
  "rating": 58,
  "logo": "./logos/lommel.webp"
 },
 {
  "id": "c223",
  "name": "Dender",
  "country": "België",
  "division": 2,
  "rating": 58,
  "logo": "./logos/dender.webp"
 },
 {
  "id": "c224",
  "name": "RWDM",
  "country": "België",
  "division": 2,
  "rating": 54,
  "logo": "./logos/rwdm.webp"
 },
 {
  "id": "c225",
  "name": "Patro Eisden",
  "country": "België",
  "division": 2,
  "rating": 54,
  "logo": "./logos/patro-eisden.webp"
 },
 {
  "id": "c226",
  "name": "Eupen",
  "country": "België",
  "division": 2,
  "rating": 52,
  "logo": "./logos/eupen.webp"
 },
 {
  "id": "c227",
  "name": "Lierse",
  "country": "België",
  "division": 2,
  "rating": 49,
  "logo": "./logos/lierse.webp"
 },
 {
  "id": "c228",
  "name": "Francs Borains",
  "country": "België",
  "division": 3,
  "rating": 49,
  "logo": "./logos/francs-borains.webp"
 },
 {
  "id": "c229",
  "name": "Lokeren",
  "country": "België",
  "division": 3,
  "rating": 47,
  "logo": "./logos/lokeren.webp"
 },
 {
  "id": "c230",
  "name": "Virton",
  "country": "België",
  "division": 3,
  "rating": 47,
  "logo": "./logos/virton.webp"
 },
 {
  "id": "c231",
  "name": "Seraing",
  "country": "België",
  "division": 3,
  "rating": 46,
  "logo": "./logos/seraing.webp"
 },
 {
  "id": "c232",
  "name": "Heist",
  "country": "België",
  "division": 3,
  "rating": 44,
  "logo": "./logos/heist.webp"
 },
 {
  "id": "c233",
  "name": "Tubize",
  "country": "België",
  "division": 3,
  "rating": 43,
  "logo": "./logos/tubize.webp"
 },
 {
  "id": "c234",
  "name": "Knokke",
  "country": "België",
  "division": 3,
  "rating": 43,
  "logo": "./logos/knokke.webp"
 },
 {
  "id": "c235",
  "name": "Deinze",
  "country": "België",
  "division": 3,
  "rating": 37,
  "logo": "./logos/deinze.webp"
 },
 {
  "id": "c236",
  "name": "Oostende",
  "country": "België",
  "division": 4,
  "rating": 35,
  "logo": "./logos/oostende.webp"
 },
 {
  "id": "c237",
  "name": "Roeselare",
  "country": "België",
  "division": 4,
  "rating": 34,
  "logo": "./logos/roeselare.webp"
 },
 {
  "id": "c238",
  "name": "Benfica",
  "country": "Portugal",
  "division": 0,
  "rating": 83,
  "logo": "./logos/benfica.webp"
 },
 {
  "id": "c239",
  "name": "Sporting CP",
  "country": "Portugal",
  "division": 0,
  "rating": 83,
  "logo": "./logos/sporting-cp.webp"
 },
 {
  "id": "c240",
  "name": "Porto",
  "country": "Portugal",
  "division": 0,
  "rating": 82,
  "logo": "./logos/porto.webp"
 },
 {
  "id": "c241",
  "name": "Braga",
  "country": "Portugal",
  "division": 0,
  "rating": 75,
  "logo": "./logos/braga.webp"
 },
 {
  "id": "c242",
  "name": "Famalicão",
  "country": "Portugal",
  "division": 0,
  "rating": 69,
  "logo": "./logos/famalicao.webp"
 },
 {
  "id": "c243",
  "name": "Vitória SC",
  "country": "Portugal",
  "division": 0,
  "rating": 67,
  "logo": "./logos/vitoria-sc.webp"
 },
 {
  "id": "c244",
  "name": "Gil Vicente",
  "country": "Portugal",
  "division": 0,
  "rating": 67,
  "logo": "./logos/gil-vicente.webp"
 },
 {
  "id": "c245",
  "name": "Santa Clara",
  "country": "Portugal",
  "division": 0,
  "rating": 66,
  "logo": "./logos/santa-clara.webp"
 },
 {
  "id": "c246",
  "name": "Moreirense",
  "country": "Portugal",
  "division": 1,
  "rating": 65,
  "logo": "./logos/moreirense.webp"
 },
 {
  "id": "c247",
  "name": "Arouca",
  "country": "Portugal",
  "division": 1,
  "rating": 65,
  "logo": "./logos/arouca.webp"
 },
 {
  "id": "c248",
  "name": "Rio Ave",
  "country": "Portugal",
  "division": 1,
  "rating": 63,
  "logo": "./logos/rio-ave.webp"
 },
 {
  "id": "c249",
  "name": "Estoril",
  "country": "Portugal",
  "division": 1,
  "rating": 63,
  "logo": "./logos/estoril.webp"
 },
 {
  "id": "c250",
  "name": "Casa Pia",
  "country": "Portugal",
  "division": 1,
  "rating": 61,
  "logo": "./logos/casa-pia.webp"
 },
 {
  "id": "c251",
  "name": "Nacional",
  "country": "Portugal",
  "division": 1,
  "rating": 61,
  "logo": "./logos/nacional.webp"
 },
 {
  "id": "c252",
  "name": "Tondela",
  "country": "Portugal",
  "division": 1,
  "rating": 61,
  "logo": "./logos/tondela.webp"
 },
 {
  "id": "c253",
  "name": "Académico Viseu",
  "country": "Portugal",
  "division": 1,
  "rating": 61,
  "logo": "./logos/academico-viseu.webp"
 },
 {
  "id": "c254",
  "name": "Marítimo",
  "country": "Portugal",
  "division": 2,
  "rating": 59,
  "logo": "./logos/maritimo.webp"
 },
 {
  "id": "c255",
  "name": "Leiria",
  "country": "Portugal",
  "division": 2,
  "rating": 59,
  "logo": "./logos/leiria.webp"
 },
 {
  "id": "c256",
  "name": "Torreense",
  "country": "Portugal",
  "division": 2,
  "rating": 59,
  "logo": "./logos/torreense.webp"
 },
 {
  "id": "c257",
  "name": "Farense",
  "country": "Portugal",
  "division": 2,
  "rating": 58,
  "logo": "./logos/farense.webp"
 },
 {
  "id": "c258",
  "name": "Vizela",
  "country": "Portugal",
  "division": 2,
  "rating": 58,
  "logo": "./logos/vizela.webp"
 },
 {
  "id": "c259",
  "name": "Penafiel",
  "country": "Portugal",
  "division": 2,
  "rating": 57,
  "logo": "./logos/penafiel.webp"
 },
 {
  "id": "c260",
  "name": "Chaves",
  "country": "Portugal",
  "division": 2,
  "rating": 55,
  "logo": "./logos/chaves.webp"
 },
 {
  "id": "c261",
  "name": "Leixões",
  "country": "Portugal",
  "division": 2,
  "rating": 55,
  "logo": "./logos/leixoes.webp"
 },
 {
  "id": "c262",
  "name": "Felgueiras",
  "country": "Portugal",
  "division": 3,
  "rating": 55,
  "logo": "./logos/felgueiras.webp"
 },
 {
  "id": "c263",
  "name": "Académica",
  "country": "Portugal",
  "division": 3,
  "rating": 54,
  "logo": "./logos/academica.webp"
 },
 {
  "id": "c264",
  "name": "Portimonense",
  "country": "Portugal",
  "division": 3,
  "rating": 53,
  "logo": "./logos/portimonense.webp"
 },
 {
  "id": "c265",
  "name": "Paços de Ferreira",
  "country": "Portugal",
  "division": 3,
  "rating": 53,
  "logo": "./logos/pacos-de-ferreira.webp"
 },
 {
  "id": "c266",
  "name": "Feirense",
  "country": "Portugal",
  "division": 3,
  "rating": 53,
  "logo": "./logos/feirense.webp"
 },
 {
  "id": "c267",
  "name": "Belenenses",
  "country": "Portugal",
  "division": 3,
  "rating": 53,
  "logo": "./logos/belenenses.webp"
 },
 {
  "id": "c268",
  "name": "Mafra",
  "country": "Portugal",
  "division": 3,
  "rating": 53,
  "logo": "./logos/mafra.webp"
 },
 {
  "id": "c269",
  "name": "Oliveirense",
  "country": "Portugal",
  "division": 3,
  "rating": 50,
  "logo": "./logos/oliveirense.webp"
 },
 {
  "id": "c270",
  "name": "Amarante",
  "country": "Portugal",
  "division": 4,
  "rating": 50,
  "logo": "./logos/amarante.webp"
 },
 {
  "id": "c271",
  "name": "Boavista",
  "country": "Portugal",
  "division": 4,
  "rating": 35,
  "logo": "./logos/boavista.webp"
 }
];

// Historical meetings from docs/clubwereld.md. See club-parity.test.mjs.
// Each pair is symmetric. These values may fade just like a new rivalry.
// The engine needs only the two IDs. It never consults the prestige table.
const openingRivals=[
 ['c23','c32'],['c23','c11'],['c23','c28'],['c4','c13'],['c1','c2'],['c0','c2'],
 ['c0','c1'],['c1','c9'],['c1','c14'],['c9','c14'],['c0','c31'],['c31','c33'],
 ['c27','c30'],['c17','c22'],['c21','c22'],['c7','c15'],['c7','c10'],['c10','c25'],
 ['c3','c2'],['c18','c19'],['c16','c2'],['c8','c12'],['c5','c26'],['c24','c26'],
 ['c20','c19'],['c34','c40'],['c35','c39'],['c36','c45'],['c36','c39'],['c48','c39'],
 ['c41','c52'],['c56','c52'],['c56','c41'],['c42','c46'],['c54','c61'],['c43','c54'],
 ['c51','c57'],['c38','c57'],['c38','c51'],['c47','c64'],['c47','c62'],['c53','c62'],
 ['c34','c37'],['c44','c49'],['c37','c49'],['c37','c44'],['c40','c50'],['c68','c69'],
 ['c69','c87'],['c69','c92'],['c87','c92'],['c76','c83'],['c83','c89'],['c81','c84'],
 ['c78','c82'],['c70','c82'],['c99','c82'],['c72','c96'],['c73','c96'],['c91','c100'],
 ['c68','c91'],['c74','c93'],['c95','c98'],['c97','c101'],['c85','c97'],['c102','c103'],
 ['c103','c104'],['c102','c115'],['c105','c112'],['c109','c118'],['c106','c109'],['c107','c108'],
 ['c107','c113'],['c108','c124'],['c125','c129'],['c123','c132'],['c120','c128'],['c126','c127'],
 ['c121','c127'],['c134','c135'],['c114','c135'],['c900133','c110'],['c102','c117'],['c136','c138'],
 ['c137','c142'],['c139','c146'],['c147','c166'],['c136','c139'],['c145','c139'],['c140','c139'],
 ['c137','c140'],['c143','c169'],['c144','c145'],['c144','c151'],['c144','c160'],['c152','c160'],
 ['c153','c167'],['c145','c162'],['c149','c156'],['c159','c165'],['c165','c168'],['c170','c171'],
 ['c170','c181'],['c173','c185'],['c174','c175'],['c172','c179'],['c177','c190'],['c188','c203'],
 ['c176','c187'],['c178','c195'],['c176','c182'],['c183','c196'],['c183','c186'],['c184','c186'],
 ['c180','c194'],['c187','c194'],['c205','c206'],['c206','c212'],['c205','c215'],['c205','c208'],
 ['c207','c210'],['c209','c212'],['c211','c219'],['c204','c206'],['c204','c224'],['c206','c224'],
 ['c218','c229'],['c216','c221'],['c213','c217'],['c213','c227'],['c209','c220'],['c238','c239'],
 ['c238','c240'],['c239','c240'],['c240','c271'],['c241','c243'],['c251','c254'],['c257','c264'],
 ['c255','c263'],['c248','c261'],['c37','c40'],['c34','c39'],['c4','c8'],['c6','c2'],
 ['c24','c8'],['c28','c32'],['c48','c37'],['c60','c57'],['c60','c51'],['c77','c88'],
 ['c141','c155'],['c138','c139'],['c149','c140'],['c205','c211'],['c232','c214'],['c232','c213'],
 ['c245','c254'],['c900066','c59'],['c900067','c48']
];
// IDs of retired clubs are never reassigned. Saved careers, match films
// and local cups can still look them up without adding them to a new draw.
const former=[
 {"id":"c66","name":"Oxford United","country":"Engeland","division":4,"rating":60,"logo":"./logos/oxford-united.webp"},
 {"id":"c67","name":"Plymouth Argyle","country":"Engeland","division":4,"rating":57,"logo":"./logos/plymouth-argyle.webp"},
 {"id":"c133","name":"Mirandés","country":"Spanje","division":3,"rating":62,"logo":"./logos/mirandes.webp"}
];
const formerPedigree={"c66":[47.2,0.0,0.0],"c67":[42.6,0.0,0.0],"c133":[54.4,0.0,0.0]};
const formerRivals=[['c133','c135']];
return {clubs,openingRivals,former,formerPedigree,formerRivals};
})();
