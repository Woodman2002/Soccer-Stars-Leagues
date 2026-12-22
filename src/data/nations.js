// data/nations.js
const modDataNations=(()=>{
/* Kaatsvoetbal 14 — landendatabase, namen en nationaliteitsverdeling (geen spellogica, alleen gegevens + kleine helpers)
   BRONNEN (peildatum 30-11-2026):
   - FIFA/Coca-Cola Men's World Ranking: officiële lijst 7 oktober 2026 (posities 1–160), aangevuld met de bekende
     verschuivingen uit de update van 18 november 2026 (Marokko 5, Portugal 6, Brazilië 7, Colombia 10, Mexico 13,
     Canada 25, Egypte 26, Australië 27, Nigeria 29, Mali 43, Slovenië 49, Chili 51).
   - World Football Elo Ratings (eloratings.net, World.tsv, opgehaald 30-11-2026). Waar geen Elo kon worden uitgelezen
     (Noord-Ierland, Noord-Macedonië, VAE, Oman, Guinee, Fiji, Nieuw-Caledonië, Salomonseilanden) is de Elo geschat uit de
     FIFA-positie (veld est:1).
   - Rusland staat op de lijst maar is geschorst voor internationale toernooien en is daarom niet opgenomen.
   De beginsterkte (veld s) is GEEN wedstrijdrating: hij bepaalt alleen bij het aanmaken/omzetten van een carrière hoe
   goed de beste spelers van een land ongeveer zijn (zie k14intl.js, 'doelprofiel'). Daarna telt alleen wat spelers doen.
   Vlaggen: flag-icons 7.6.0 (MIT-licentie, © Panayiotis Lipiridis), lokaal in ./flags/. */

/* code, naam, vlagbestand, confederatie, FIFA-positie, Elo, cultuur (namen), grootte (talentaanbod 1–5) */
const RAW=`ESP|Spanje|es|UEFA|1|2258|es|5
ARG|Argentinië|ar|CONMEBOL|2|2158|ar|5
FRA|Frankrijk|fr|UEFA|3|2069|fr|5
ENG|Engeland|gb-eng|UEFA|4|2182|en|5
MAR|Marokko|ma|CAF|5|1899|ma|4
POR|Portugal|pt|UEFA|6|2005|pt|4
BRA|Brazilië|br|CONMEBOL|7|1983|br|5
BEL|België|be|UEFA|8|1994|be|4
NED|Nederland|nl|UEFA|9|1953|nl|4
COL|Colombia|co|CONMEBOL|10|1987|co|4
SUI|Zwitserland|ch|UEFA|12|1976|ch|3
GER|Duitsland|de|UEFA|13|1953|de|5
MEX|Mexico|mx|CONCACAF|13|1841|mx|4
CRO|Kroatië|hr|UEFA|14|1858|hr|3
ITA|Italië|it|UEFA|15|1925|it|5
USA|Verenigde Staten|us|CONCACAF|16|1810|us|4
JPN|Japan|jp|AFC|17|1898|jp|4
SEN|Senegal|sn|CAF|18|1812|sn|3
NOR|Noorwegen|no|UEFA|19|1935|no|3
URU|Uruguay|uy|CONMEBOL|20|1870|uy|3
DEN|Denemarken|dk|UEFA|21|1894|dk|3
AUT|Oostenrijk|at|UEFA|22|1838|at|3
IRN|Iran|ir|AFC|23|1743|ir|3
ECU|Ecuador|ec|CONMEBOL|24|1856|ec|3
CAN|Canada|ca|CONCACAF|25|1762|ca|3
EGY|Egypte|eg|CAF|26|1703|eg|3
AUS|Australië|au|AFC|27|1772|au|3
ALG|Algerije|dz|CAF|28|1688|dz|3
NGA|Nigeria|ng|CAF|29|1699|ng|4
CIV|Ivoorkust|ci|CAF|29|1719|ci|3
TUR|Turkije|tr|UEFA|31|1750|tr|4
KOR|Zuid-Korea|kr|AFC|32|1723|kr|3
PAR|Paraguay|py|CONMEBOL|33|1856|py|2
SWE|Zweden|se|UEFA|34|1783|se|3
UKR|Oekraïne|ua|UEFA|36|1721|ua|3
POL|Polen|pl|UEFA|37|1746|pl|3
HUN|Hongarije|hu|UEFA|38|1746|hu|2
WAL|Wales|gb-wls|UEFA|39|1664|wal|2
COD|DR Congo|cd|CAF|40|1675|cd|3
GRE|Griekenland|gr|UEFA|41|1797|gr|2
CMR|Kameroen|cm|CAF|42|1636|cm|3
SCO|Schotland|gb-sct|UEFA|43|1715|sco|2
MLI|Mali|ml|CAF|43|1652|ml|3
SRB|Servië|rs|UEFA|44|1653|rs|3
SVK|Slowakije|sk|UEFA|45|1652|sk|2
PAN|Panama|pa|CONCACAF|46|1661|pa|2
RSA|Zuid-Afrika|za|CAF|48|1593|za|3
VEN|Venezuela|ve|CONMEBOL|49|1723|ve|2
SVN|Slovenië|si|UEFA|49|1751|si|2
CHI|Chili|cl|CONMEBOL|51|1726|cl|2
CZE|Tsjechië|cz|UEFA|51|1647|cz|3
PER|Peru|pe|CONMEBOL|53|1689|pe|2
CRC|Costa Rica|cr|CONCACAF|54|1583|cr|2
KSA|Saoedi-Arabië|sa|AFC|55|1642|sa|2
IRL|Ierland|ie|UEFA|56|1728|irl|2
BIH|Bosnië en Herzegovina|ba|UEFA|57|1672|ba|2
ROU|Roemenië|ro|UEFA|58|1566|ro|3
UZB|Oezbekistan|uz|AFC|59|1646|uz|2
QAT|Qatar|qa|AFC|60|1455|gulf|1
TUN|Tunesië|tn|CAF|61|1488|tn|2
BFA|Burkina Faso|bf|CAF|62|1551|bf|2
IRQ|Irak|iq|AFC|63|1539|iq|2
NIR|Noord-Ierland|gb-nir|UEFA|64|1560|nir|1
UAE|Verenigde Arabische Emiraten|ae|AFC|65|1560|gulf|1
ALB|Albanië|al|UEFA|66|1650|al|2
HON|Honduras|hn|CONCACAF|67|1530|hn|2
CPV|Kaapverdië|cv|CAF|68|1521|cv|1
JAM|Jamaica|jm|CONCACAF|69|1570|jm|2
GHA|Ghana|gh|CAF|70|1515|gh|3
MKD|Noord-Macedonië|mk|UEFA|71|1540|mk|1
JOR|Jordanië|jo|AFC|72|1644|jo|1
ISL|IJsland|is|UEFA|73|1639|is|1
GEO|Georgië|ge|UEFA|74|1584|ge|2
FIN|Finland|fi|UEFA|75|1515|fi|2
KOS|Kosovo|xk|UEFA|76|1675|al|1
ISR|Israël|il|UEFA|77|1640|il|2
BOL|Bolivia|bo|CONMEBOL|78|1601|bo|2
CUW|Curaçao|cw|CONCACAF|80|1484|cw|1
OMA|Oman|om|AFC|81|1500|gulf|1
GUI|Guinee|gn|CAF|82|1520|gn|2
HAI|Haïti|ht|CONCACAF|84|1545|ht|2
NZL|Nieuw-Zeeland|nz|OFC|88|1563|nzl|1
CHN|China|cn|AFC|96|1354|cn|4
SUR|Suriname|sr|CONCACAF|128|1459|sr|1
SOL|Salomonseilanden|sb|OFC|152|1150|mel|1
FIJ|Fiji|fj|OFC|154|1160|mel|1
NCL|Nieuw-Caledonië|nc|OFC|156|1150|ncl|1`;
const EST=new Set(['NIR','UAE','MKD','OMA','GUI','SOL','FIJ','NCL']);
const ORDER=['UEFA','CONMEBOL','CONCACAF','CAF','AFC','OFC'];
const CONF={UEFA:'Europa (UEFA)',CONMEBOL:'Zuid-Amerika (CONMEBOL)',CONCACAF:'Noord- en Midden-Amerika (CONCACAF)',CAF:'Afrika (CAF)',AFC:'Azië (AFC)',OFC:'Oceanië (OFC)'};
const list=RAW.split('\n').map(l=>{const [c,n,f,k,fifa,elo,cul,size]=l.split('|');return {c,n,f,k,fifa:+fifa,elo:+elo,cul,size:+size,est:EST.has(c)?1:0}});
/* beginsterkte: Elo weegt het zwaarst (voorspelt uitslagen beter), de FIFA-positie dempt uitschieters */
const fifaElo=r=>2250-Math.log(Math.max(1,r))*165; // grove omzetting FIFA-positie → Elo-schaal (pos 1 ≈ 2250, 10 ≈ 1870, 50 ≈ 1605, 150 ≈ 1425)
for(const x of list){x.mix=Math.round(x.elo*.75+fifaElo(x.fifa)*.25)}
const byCode=Object.fromEntries(list.map(x=>[x.c,x])),byName=Object.fromEntries(list.map(x=>[x.n,x]));
/* competitielanden van het spel → nationaliteit */
const LEAGUE={Nederland:'NED',Engeland:'ENG',Duitsland:'GER',Spanje:'ESP',Italië:'ITA',Frankrijk:'FRA',België:'BEL',Portugal:'POR'};

/* ---------- namen ---------- */
// '_' = spatie. Voornamen per taalgebied, achternamen per land. Alleen verzonnen combinaties.
const FN={
nl:'Daan Sem Lucas Milan Levi Luuk Thijs Jesse Bram Stijn Tim Lars Ruben Thomas Niels Joey Kevin Mats Jens Wout Sven Teun Gijs Koen Quinten Ryan Noah Finn Jari Sander Mees Tygo Boaz Siem Rens Dirk Joep Melle Ties',
be:'Arne Wout Lander Jonas Siebe Robbe Seppe Kobe Thibaut Maxime Hugo Romain Julien Arthur Louis Nathan Ilias Yari Matisse Jelle Brecht Dries Toon Mathias Senne Cédric Loïs Jordi Elias Wannes',
en:'Harry Jack Oliver George Charlie James Harvey Callum Jordan Mason Kyle Aaron Reece Luke Jamie Ben Tom Sam Josh Ryan Lewis Danny Marcus Tyler Ollie Archie Alfie Freddie Rhys Kobbie Jarell Tino Ethan Conor Morgan',
sco:'Callum Ross Scott Kieran Andrew Lewis Craig Euan Fraser Grant Ryan Liam Calum Jamie Stuart Lyndon Ewan Ross Kenny Billy',
wal:'Rhys Aaron Dylan Owen Ethan Gethin Iwan Dafydd Ioan Connor Joe Harry Wes Brennan Jordan Kieffer Sorba Nathan Rubin Lewis',
irl:'Seán Cian Conor Darragh Oisín Ciarán Eoin Shane Niall Rory Aidan Patrick Callum Jamie Evan Finn Liam Dara Jayson Festy',
nir:'Conor Jamie Shea Daniel Trai Paddy Ali Dion Ciaron Shane Isaac Craig Ethan Jordan Gavin Josh',
us:'Tyler Brandon Christian Weston Josh Matt Chris Zack Jordan Logan Caleb Ethan Mason Austin Cody Dylan Jalen Malik DeAndre Gio Brenden Tanner Cade Miles Haji',
can:'Liam Noah Jacob Logan Ethan Jonathan Samuel Mathieu Olivier Justin Kyle Derek Ismaël Richie Jayden Cyle Tajon Ali Theo Moïse',
aus:'Mitchell Jackson Riley Harry Cooper Lachlan Bailey Jordan Nathan Aiden Kye Jamie Brodie Josh Connor Nestory Alessandro Cameron Keanu Jordy',
nzl:'Liam Tyler Matthew Marko Elijah Joe Sarpreet Callan Ben Tim Finn Logan Kosta Alex Bill Michael',
de:'Lukas Leon Jonas Felix Niklas Tim Jan Florian Maximilian Julian Moritz Paul Tobias Fabian Kai Marco Matthias Philipp Benedikt Jannik Luca Nico Sebastian Dominik Robin Kevin Malick Jamal Tom Lennart',
at:'Lukas Florian Marcel David Stefan Christoph Patrick Konrad Nicolas Romano Kevin Maximilian Alexander Michael Philipp Andreas Junior Leopold Matthias Tobias',
ch:'Remo Silvan Fabian Manuel Kevin Noah Ruben Cédric Loris Yvon Michel Denis Nico Dan Zeki Ardon Filip Renato Fabian Gregor Leonidas Joël',
fr:'Lucas Hugo Théo Nathan Louis Enzo Mathis Tom Maxime Antoine Adrien Raphaël Clément Baptiste Jules Aurélien Benjamin Florian Alexandre Jordan Kevin Moussa Ibrahim Youssouf Wesley Mattéo Warren Bradley Malo Désiré Rayan Wilfried',
es:'Pablo Álvaro Sergio Javier Daniel Alejandro David Adrián Hugo Iker Mario Diego Carlos Marcos Rubén Raúl Jorge Íñigo Unai Aitor Pedro Fernando Óscar Mikel Gonzalo Iván Nacho Borja Dani Rodrigo Fermín Aleix Martín',
ar:'Nicolás Emiliano Julián Enzo Alexis Rodrigo Leandro Facundo Matías Gonzalo Franco Thiago Valentín Agustín Lucas Ezequiel Germán Exequiel Nahuel Lisandro Cristian Nicolás Santiago Máximo Giuliano Claudio',
uy:'Federico Rodrigo Agustín Matías Nicolás Facundo Santiago Maximiliano Mathías Manuel Lucas Diego Brian Sebastián Ronald Giorgian Guillermo José Martín Joaquín',
co:'Juan Luis Jhon Jefferson Wilmar Duván Andrés Camilo Santiago Sebastián Jorge Daniel Kevin Richard Mateus Yaser Jhon_Jáder Déiver Jhojan Carlos Davinson Johan',
ec:'Moisés Piero Enner Jeremy Kendry Willian Félix Ángelo Alan Carlos José Byron Michael Gonzalo John Jordy Kevin Joel Leonardo Pervis',
latam:'José Luis Carlos Jesús Héctor Edson Raúl Santiago Diego Alexis Andrés Guillermo César Jorge Uriel Érick Johan Rodolfo Kevin Bryan Anthony Joel Óscar Alberto Christian Luis_Fernando Juan_Pablo Darwin Alfredo Yeferson',
pt:'João Rafael Diogo Rúben Pedro Gonçalo Tiago André Nuno Bruno Ricardo Francisco Miguel Rui Hugo Fábio Daniel Renato Nélson Tomás Duarte Henrique Martim Bernardo Samuel Geovany Rodrigo',
br:'Gabriel Lucas Matheus Pedro Guilherme Rafael Vinícius João Felipe Bruno Gustavo Thiago Eduardo Rodrigo Diego Leonardo Caio Danilo Douglas Éverton Wellington Willian Igor Murilo Renan Allan Arthur Luiz André Endrick Kaio Wesley Yan Savinho',
cv:'Ryan Jamiro Garry Kevin Stopira Dailon Jovane Bebé Logan Willy Hélio Kenny Steven Sidny Patrick',
it:'Lorenzo Federico Alessandro Matteo Francesco Andrea Marco Davide Gianluca Nicolò Giacomo Riccardo Stefano Simone Luca Giovanni Daniele Leonardo Mattia Gabriele Manuel Domenico Sandro Fabio Tommaso Pietro Antonio Salvatore Raoul Destiny',
dk:'Mikkel Rasmus Kasper Andreas Jonas Mathias Emil Christian Simon Frederik Jesper Morten Nicolai Mads Oliver Jakob Victor Thomas Joachim Gustav Patrick Elias',
se:'Erik Johan Viktor Gustav Oscar Emil Isak Albin Filip Ludvig Anton Hugo Elias Jesper Sebastian Kristoffer Alexander Linus Samuel Pontus Dejan Yasin',
no:'Martin Sander Kristian Ole Jonas Magnus Fredrik Henrik Even Sindre Morten Stian Mathias Tobias Marius Kristoffer Andreas Jørgen Håkon Leo Antonio Oscar',
is:'Jón Aron Birkir Hörður Arnór Rúnar Ari Hákon Ísak Andri Stefán Kári Guðmundur Sverrir Jóhann Orri Willum',
fi:'Teemu Joel Lukas Glen Robin Fredrik Jere Rasmus Leo Daniel Jaakko Niko Onni Pyry Topi Oliver',
hr:'Luka Ivan Marko Josip Mateo Ante Mario Nikola Duje Lovro Borna Domagoj Andrej Mislav Bruno Dominik Petar Kristijan Martin Filip Toni Ivo',
rs:'Nikola Stefan Aleksandar Luka Marko Dušan Filip Nemanja Milan Uroš Lazar Strahinja Andrija Dejan Miloš Veljko Ognjen Vanja Đorđe Jovan',
ba:'Amar Ermedin Haris Muhamed Sead Kenan Armin Adnan Dženis Benjamin Emir Tarik Elvis Anel Smail Ermin Jusuf Esmir',
si:'Jan Žan Luka Jaka Nejc Timi Andraž Benjamin Miha Rok Žiga Matic Erik Adam Domen Petar David Vanja',
mk:'Eljif Enis Ezgjan Bojan Visar Darko Stefan Jani Tihomir Agon Milan Boban Kire Nikola Arijan Marjan',
al:'Armando Elseid Ermir Kristjan Arlind Nedim Myrto Ardian Klaus Jasir Sokol Berat Endri Rey Medon Arber Lirim Florent Edon Vedat Milot Fidan',
pl:'Jakub Kacper Mateusz Bartosz Piotr Krzysztof Kamil Tomasz Paweł Michał Sebastian Przemysław Karol Jan Szymon Łukasz Damian Patryk Arkadiusz Nicola Oskar Filip',
cz:'Jakub Tomáš Lukáš Jan Adam Ondřej Vojtěch David Patrik Matěj Michal Václav Antonín Pavel Ladislav Martin Mojmír Tomáš',
sk:'Marek Milan Ondrej Peter Juraj Lukáš Tomáš Dávid Matúš Róbert Stanislav Denis Ivan Martin Leo László',
ua:'Andriy Oleksandr Mykola Ruslan Vitaliy Taras Serhiy Viktor Artem Illia Mykhailo Heorhiy Roman Yevhen Bohdan Denys Dmytro Vladyslav Maksym Volodymyr',
hu:'Dominik Roland Ádám Bence Dániel Márton Zsolt Attila Balázs Levente Gergő Kristóf Barnabás Milán Péter Tamás Callum Willi',
ro:'Andrei Alexandru Ionuț Răzvan Florin Nicolae Dennis Darius Valentin Vlad Bogdan Cristian Radu Mihai Adrian Ștefan Marius Ianis Louis',
gr:'Giorgos Kostas Dimitris Nikos Vangelis Christos Panagiotis Ioannis Thanasis Anastasios Manolis Petros Stelios Fotis Tasos Lefteris Konstantinos Christoforos',
tr:'Mehmet Emre Burak Kaan Hakan Arda Ozan Okay Kerem Yusuf Barış Ferdi Abdülkerim Mert Ahmet Oğuz Salih Berkan Orkun Cenk İsmail Kenan Semih Can',
ge:'Giorgi Khvicha Otar Guram Zuriko Luka Saba Levan Budu Georges Nika Davit Anzor Lasha Irakli',
il:'Eran Manor Dor Omri Shon Liel Mohammad Oscar Gabi Anan Dia Yarden Idan Roy Ofri Sheran',
arab:'Youssef Sofiane Noussair Azzedine Bilal Amine Ayoub Ilias Zakaria Soufiane Abdelhamid Anass Oussama Mohamed Brahim Ismael Selim Nayef Adam Hamza Yassine Karim Mehdi Nabil Rami',
eg:'Mohamed Ahmed Mahmoud Omar Mostafa Karim Hamdi Tarek Hossam Amr Emam Marwan Ibrahim Youssef Ramadan Akram Ziad Hamza',
gulf:'Abdullah Salem Fahad Sultan Faisal Nawaf Khalid Saud Hassan Ali Mohammed Saleh Yasser Abdulrahman Musab Firas Hatan Ayman Akram Ahmed',
iq:'Ali Ahmed Mohanad Aymen Ibrahim Amjad Zidane Hussein Bashar Safaa Rebin Frans Merchas Jalal Youssef Hasan',
jo:'Musa Yazan Mahmoud Ali Ehsan Ibrahim Nizar Mohammad Saleem Yousef Rajaei Abdallah Amer Hamza',
wfr:'Moussa Ibrahima Mamadou Cheikh Ismaïla Pape Abdou Idrissa Youssouf Lamine Krépin Serge Franck Wilfried Jean Christian Eric Junior André Bryan Georges Nicolas Olivier Karl Vincent Martin Habib Sékou Amadou Boubacar Simon Oumar Christ',
wen:'Victor Samuel Kelechi Wilfred Alex Calvin Frank Joe Moses Paul Chidera Emmanuel Terem Ola Taiwo Kenneth Bright Chukwuemeka Tochukwu Femi Tunde Chinedu Raphael Fisayo Kwame Kofi Kwabena Thomas Jordan Mohammed Daniel Tariq Joseph Abdul Ernest Kamaldeen Osman Antoine',
za:'Percy Teboho Ronwen Themba Lyle Thapelo Siyabonga Mihlali Aubrey Bongokuhle Khuliso Sipho Evidence Relebohile Mothobi Iqraam',
jp:'Takumi Daichi Wataru Ritsu Junya Hiroki Yuto Kou Shogo Reo Kaito Sota Haruto Yuki Ren Hayato Kenta Shunsuke Taiga Riku Keito Daizen Koki Ao Yukinari',
kr:'Woo-young Seung-ho Jae-sung Hyun-woo Tae-hwan Jun-ho Sung-hoon Dong-gyeong Seol-young Jin-su Ji-ho Hyeon-gyu Do-hyun Ji-sol Min-kyu Yeong-woo Joon-ho Hyun-jun',
ir:'Mehdi Ali Alireza Saman Ehsan Milad Hossein Majid Ahmad Saeid Morteza Mohammad Omid Karim Reza Amir Payam Shoja Vahid Aria',
uz:'Eldor Abbosbek Otabek Jaloliddin Oston Khojimat Abdukodir Rustam Jamshid Azizbek Umar Odiljon Sherzod Dostonbek Igor',
cn:'Wu Zhang Wei Li Yang Jiang Gao Liu Chen Zhu Huang Lin Xu Tan Bai He Wang Fei Xie Zhou',
jm:'Leon Michail Bobby Ravel Shamar Demarai Kasey Amari\'i Ethan Dexter Kemar Andre Damion Javain Kevon Jahmali',
ht:'Duckens Frantzdy Derrick Bryan Carlens Ruben Danley Mondy Josué Jean-Ricner Garven Steeven Hannes Fafà Kevin Wilde-Donald',
cw:'Juninho Leandro Jurien Gleofilo Shurandy Kevin Jarchinio Livano Roshon Tyrese Sontje Brandley Jearl Riechedly Godfried Eloy Cuco Kenji Ar\'jany',
sr:'Sheraldo Ryan Myenty Tyrone Jaïro Gyliano Dhoraso Ferdinand Damil Kenneth Jean-Paul Radinio Tjaronn Joel Dion Djevencio Virgil Florian',
mel:'Roy Taniela Atonio Christopher Tevita Sitiveni Raphael Gagame Micah Joses Malakai Kavaia Rusiate Jerry Clayton Alex',
ncl:'Georges Cédric Joël Roy Jean-Philippe Bertrand Emile Rocky Pierre Steeve Wiwa Kevin Jekob Brice',
pa:'Aníbal Adalberto José Michael Carlos Edgar Ismael Alberto Fidel Éric Cristian César Abdiel Roderick Azarías Orlando',
hn:'Alberth Romell Anthony Bryan Kervin Denil Luis Jorge Deiby Michaell Jonathan Andy Edwin Rigoberto Joseph',
};
const LN={
NED:'de_Jong Jansen de_Vries van_den_Berg van_Dijk Bakker Janssen Visser Smit Meijer de_Boer Mulder de_Groot Bos Vos Peters Hendriks van_Leeuwen Dekker Brouwer de_Wit Dijkstra Smits de_Graaf van_der_Meer van_der_Linden Kok Jacobs de_Haan Vermeulen van_den_Heuvel van_der_Veen van_den_Broek de_Bruijn van_der_Heijden Schouten van_Beek Willems van_Vliet Timmermans Kuipers Verhoeven Prins Huisman Koster Postma Hoekstra Wolters Veenstra Blom',
BEL:'Peeters Janssens Maes Jacobs Mertens Willems Claes Goossens Wouters De_Smet Dubois Lambert Dupont Martin Lemaire Hermans Van_Damme De_Backer Verstraete Michiels Desmet Leclercq Simon Laurent Dumont Renard Van_den_Bossche De_Clercq Pauwels Coppens Hendrickx Vandenberghe Lemmens Verhaegen Bogaert Cools',
ENG:'Smith Jones Taylor Brown Williams Wilson Johnson Davies Robinson Wright Thompson Evans Walker White Roberts Green Hall Wood Jackson Clarke Harris Cooper King Baker Hughes Ward Turner Hill Moore Bennett Shaw Mills Barnes Palmer Cole Lloyd Stevens Marsh Fletcher Dawson Holt Simpson Ellis Murray',
SCO:'MacDonald Campbell Stewart Robertson Anderson McKenzie Murray Ferguson McLean Reid Fraser Henderson Paterson Morrison Ross Kerr Graham Hamilton Wallace Cameron Duncan McGregor Sinclair Gordon McAllister Docherty',
WAL:'Jones Williams Davies Evans Thomas Roberts Hughes Lewis Morgan Griffiths Price Rees Lloyd Powell Edwards Owen Pritchard Parry Vaughan Jenkins Harries Bowen',
IRL:'Murphy Kelly O\'Sullivan Walsh O\'Brien Byrne Ryan O\'Connor O\'Neill Doyle McCarthy Gallagher Doherty Kennedy Lynch Quinn Brennan Duffy Nolan Fitzgerald Kavanagh Cullen Molumby',
NIR:'McCann Wilson Patterson Thompson Hume McNair Lavery Magennis Charles Spencer Kennedy Devine Price Ballard McMenamy Bradley Hazard Toal',
USA:'Miller Davis Garcia Rodriguez Martinez Anderson Thomas Moore Jackson Martin Lee Thompson White Harris Clark Young Allen Wright Scott Adams Nelson Carter Mitchell Robinson Turner Reyna Hayes Brooks Freeman',
CAN:'Tremblay Roy Gagnon Côté Bouchard Wilson MacDonald Campbell Johnston Stewart Lavoie Fortin Morin Ross Murray Hamilton Fraser Leblanc Gauthier Ouellet Larin Johnson',
AUS:'Smith Kelly Ryan Mitchell Murphy Walsh Campbell Brown Wilson Martin Taylor Cooper Hunt Fletcher Irvine Stewart Hope Boyle Wright Baker Souttar Leckie',
NZL:'Wood Bell Reid Barbarouses Thomas Garbett Just Cacace Singh Payne Tuiloma Rufer Boxall Waine Sail Old',
GER:'Müller Schmidt Schneider Fischer Weber Meyer Wagner Becker Schulz Hoffmann Koch Richter Klein Wolf Schröder Neumann Schwarz Zimmermann Braun Krüger Hofmann Hartmann Lange Werner Krause Lehmann Köhler Maier Herrmann König Walter Kaiser Fuchs Vogel Friedrich Scholz Berger Seidel Graf Brandt',
AUT:'Gruber Huber Bauer Wagner Pichler Steiner Moser Mayer Hofer Leitner Berger Fuchs Eder Fischer Schmid Winkler Weber Schwarz Maier Reiter Brunner Lang Baumgartner Auer Wimmer Egger Holzer Lechner Aigner Haas',
SUI:'Müller Meier Schmid Keller Weber Huber Meyer Schneider Steiner Fischer Gerber Brunner Baumann Frei Zimmermann Moser Widmer Wyss Graf Roth Bühler Kälin Favre Rochat Bonvin Pittet Rossi Bianchi Okafor Embolo',
FRA:'Martin Bernard Dubois Thomas Robert Richard Petit Durand Leroy Moreau Simon Laurent Lefebvre Michel Garcia David Bertrand Roux Vincent Fournier Morel Girard André Mercier Dupont Lambert Bonnet François Legrand Garnier Faure Rousseau Blanc Guerin Perrin Morin Mathieu Gauthier Diallo Traoré Koné Camara Sissoko Touré Fofana Diaby Coulibaly Mendy Badiashile',
ESP:'García Fernández González Rodríguez López Martínez Sánchez Pérez Gómez Martín Jiménez Ruiz Hernández Díaz Moreno Muñoz Álvarez Romero Alonso Gutiérrez Navarro Torres Domínguez Vázquez Ramos Gil Ramírez Serrano Blanco Molina Morales Suárez Ortega Delgado Castro Ortiz Rubio Marín Sanz Iglesias Medina Garrido Cortés Castillo Santos Lozano Guerrero Cano Prieto Méndez Cruz Calvo Gallego Vidal León Herrera Peña Aguirre Zubimendi Oyarzabal',
ARG:'Fernández González Rodríguez Gómez Díaz Martínez Pérez Romero Sosa Álvarez Torres Ruiz Ramírez Flores Acosta Benítez Medina Herrera Suárez Aguirre Giménez Gutiérrez Pereyra Molina Castro Ortiz Silva Ledesma Quiroga Ojeda Correa Ferreyra Luna Cabrera Ríos Palacios Barco Soulé Paz',
URU:'Rodríguez González Fernández Pérez Martínez Silva Sosa Suárez Cáceres Olivera Pereira Méndez Cabrera Píriz Viera Acosta De_León Gutiérrez Machado Correa Ugarte Ruiz Bueno Araújo Viña',
COL:'Rodríguez Gómez Martínez Díaz Hernández Castro Muñoz Rojas Moreno Vargas Jiménez Ortiz Arias Mina Cuesta Lerma Valencia Mosquera Murillo Zapata Borja Palacios Quintero Cardona Carrascal Lucumí Ríos Machado',
ECU:'Caicedo Estupiñán Valencia Hincapié Plata Preciado Méndez Cifuentes Arboleda Ibarra Torres Mena Sornoza Castillo Quiñónez Angulo Cortez Hurtado Corozo Rodríguez Páez Pacho Yeboah Franco',
MEX:'Hernández García Martínez López González Pérez Rodríguez Sánchez Ramírez Cruz Flores Gómez Morales Vázquez Reyes Jiménez Torres Díaz Gutiérrez Ruiz Mendoza Aguilar Ortiz Moreno Castillo Romero Álvarez Chávez Rivera Juárez Montes Vega Araujo Salcedo Huerta Gallardo',
PAR:'Benítez Gómez González Martínez Sosa Rojas Giménez Cáceres Almirón Romero Villasanti Balbuena Gamarra Alderete Enciso Sanabria Galarza Bobadilla Velázquez Cubas Fernández',
VEN:'Rondón Machís Herrera Martínez Rincón Soteldo Savarino Osorio Navarro Ferraresi González Aramburu Romo Casseres Sosa Cádiz Bello Graterol Peña',
CHI:'Vidal Sánchez Medel Aránguiz Valdés Pulgar Isla Díaz Brereton Assadi Suazo Osorio Echeverría Loyola Guerrero Kuscevic Galdames Catalán Cortés',
PER:'Guerrero Carrillo Advíncula Yotún Zambrano Callens Tapia Peña Flores Gallese Lapadula Polo Reyna Castillo Grimaldo Quispe Sonne Concha',
BOL:'Moreno Martins Vaca Justiniano Chura Saucedo Villamíl Haquín Lampe Terceros Algarañaz Paniagua Abrego Cuéllar Miranda Montaño',
POR:'Silva Santos Ferreira Pereira Oliveira Costa Rodrigues Martins Jesus Sousa Fernandes Gonçalves Gomes Lopes Marques Alves Almeida Ribeiro Pinto Carvalho Teixeira Moreira Correia Mendes Nunes Soares Vieira Monteiro Cardoso Rocha Neves Coelho Cruz Cunha Pires Ramos Reis Simões Antunes Matos Fonseca Morais Machado Leite Mota Tavares Barbosa',
BRA:'Silva Santos Oliveira Souza Lima Pereira Ferreira Costa Rodrigues Almeida Nascimento Alves Carvalho Araújo Ribeiro Gomes Martins Rocha Barbosa Melo Barros Cardoso Teixeira Dias Moura Cavalcanti Freitas Monteiro Mendes Ramos Andrade Batista Vieira Nunes Moraes Pinheiro Campos Correia Fonseca Machado Paquetá Militão Henrique',
CPV:'Tavares Semedo Monteiro Rodrigues Varela Lopes Fortes Pina Mendes Andrade Borges Duarte Gomes Moreira Fernandes Brito',
ITA:'Rossi Russo Ferrari Esposito Bianchi Romano Colombo Ricci Marino Greco Bruno Gallo Conti De_Luca Mancini Costa Giordano Rizzo Lombardi Moretti Barbieri Fontana Santoro Mariani Rinaldi Caruso Ferrara Galli Martini Leone Longo Gentile Martinelli Vitale Lombardo Serra Coppola De_Santis D\'Angelo Marchetti Parisi Villa Ferraro Ferri Fabbri Bianco Marini Grasso Valentini',
DEN:'Nielsen Jensen Hansen Pedersen Andersen Christensen Larsen Sørensen Rasmussen Jørgensen Petersen Madsen Kristensen Olsen Thomsen Christiansen Poulsen Johansen Møller Mortensen Knudsen Jakobsen Lund Holm Friis Dahl Skov Bach Vestergaard Højbjerg',
SWE:'Johansson Andersson Karlsson Nilsson Eriksson Larsson Olsson Persson Svensson Gustafsson Pettersson Jonsson Jansson Hansson Bengtsson Jönsson Lindberg Jakobsson Magnusson Lindström Olofsson Lindqvist Lindgren Berg Axelsson Bergström Lundberg Lundgren Holm Sandberg',
NOR:'Hansen Johansen Olsen Larsen Andersen Pedersen Nilsen Kristiansen Jensen Karlsen Johnsen Pettersen Eriksen Berg Haugen Hagen Johannessen Andreassen Jacobsen Dahl Jørgensen Halvorsen Henriksen Lund Sørensen Moen Strand Solberg Bakken Kristoffersen',
ISL:'Jónsson Gunnarsson Sigurðsson Guðmundsson Einarsson Magnússon Ólafsson Kristjánsson Stefánsson Jóhannsson Björnsson Árnason Halldórsson Þórsson Sævarsson Haraldsson Eiðsson Skúlason Traustason Baldursson',
FIN:'Korhonen Virtanen Mäkinen Nieminen Mäkelä Hämäläinen Laine Heikkinen Koskinen Järvinen Lehtonen Lehtinen Saarinen Salminen Heinonen Niemi Kinnunen Salonen Turunen Lahtinen',
CRO:'Horvat Kovačević Babić Marić Jurić Novak Kovačić Knežević Vuković Marković Petrović Matić Tomić Pavlović Kovač Božić Blažević Grgić Pavić Radić Perić Šarić Lovrić Vidović Perković Popović Lučić Brkić Bašić Herceg',
SRB:'Jovanović Petrović Nikolić Marković Đorđević Stojanović Ilić Stanković Pavlović Milošević Todorović Kostić Popović Živković Ristić Lukić Savić Mitrović Radovanović Milenković Lazović Janković Obradović Simić Mladenović Veljković',
BIH:'Hodžić Begić Hadžić Kovačević Delić Mehmedović Ibrahimović Hasanović Halilović Omerović Alić Mujić Salihović Karić Šehić Bešić Dedić Ahmetović Kadić Hadžiahmetović',
SVN:'Novak Horvat Krajnc Kovačič Zupančič Potočnik Kos Vidmar Golob Mlakar Kralj Božič Turk Zupan Bizjak Hribar Korošec Rozman Kotnik Gorenc',
MKD:'Trajkovski Ristovski Nikolov Stojanov Bardhi Alioski Velkovski Musliu Elmas Bejtulai Dimitrievski Zajkov Ademi Churlinov Atanasov Serafimov',
ALB:'Hoxha Shehu Berisha Gashi Krasniqi Kola Dervishi Bajrami Leka Mema Uzuni Ramadani Cikalleshi Basha Daku Gjasula Muçi Laçi Hasani Abrashi Kryeziu Rrahmani',
KOS:'Krasniqi Gashi Berisha Hoxha Morina Kastrati Bytyqi Rashica Muslija Zhegrova Vojvoda Aliti Paqarada Hadergjonaj Dresevic Muriqi Krasniqi Shala',
POL:'Nowak Kowalski Wiśniewski Wójcik Kowalczyk Kamiński Szymański Woźniak Dąbrowski Kozłowski Jankowski Mazur Wojciechowski Kwiatkowski Krawczyk Kaczmarek Piotrowski Grabowski Zając Pawłowski Michalski Król Wieczorek Jabłoński Wróbel Nowakowski Majewski Olszewski Stępień Malinowski Jaworski Adamczyk Dudek Nowicki Pawlak Górski Witkowski Walczak',
CZE:'Novák Svoboda Novotný Dvořák Černý Procházka Kučera Veselý Horák Němec Pokorný Marek Pospíšil Hájek Jelínek Král Růžička Beneš Fiala Sedláček Doležal Zeman Kolář Navrátil Čermák',
SVK:'Horváth Kováč Varga Tóth Nagy Baláž Szabó Molnár Balog Lukáč Šimko Polák Kollár Hudák Novák Kováčik Mikuš Benko Duda Gregor',
UKR:'Kovalenko Bondarenko Tkachenko Kravchenko Oliynyk Shevchuk Polishchuk Boyko Melnyk Lysenko Marchenko Rudenko Savchenko Petrenko Klymenko Pavlenko Moroz Tkachuk Kovalchuk Sydorenko Kuzmenko Levchenko Hrytsenko Ponomarenko Doroshenko',
HUN:'Nagy Kovács Tóth Szabó Horváth Varga Kiss Molnár Németh Farkas Balogh Papp Takács Juhász Lakatos Mészáros Oláh Simon Rácz Fekete Szilágyi Török Fehér Balázs Gál Kocsis Pintér Szűcs Hegedűs',
ROU:'Popescu Ionescu Popa Pop Radu Dumitru Stan Stoica Gheorghe Matei Ciobanu Ilie Rusu Munteanu Constantin Marin Florea Dinu Mihai Toma Lungu Neagu Barbu Nistor Ene Tănase Moldovan Sârbu Coman',
GRE:'Papadopoulos Papageorgiou Oikonomou Georgiou Nikolaidis Dimitriou Christodoulou Konstantinidis Vlachos Ioannidis Makris Karagiannis Pappas Angelopoulos Alexiou Athanasiou Michailidis Papadakis Antoniou Stavropoulos Kyriakou Zervas Galanis',
TUR:'Yılmaz Kaya Demir Şahin Çelik Yıldız Yıldırım Öztürk Aydın Özdemir Arslan Doğan Kılıç Aslan Çetin Kara Koç Kurt Özkan Şimşek Polat Erdoğan Ünal Akın Aksoy Güler Tekin Bulut Korkmaz Uçar',
GEO:'Beridze Kapanadze Gelashvili Lobjanidze Kiteishvili Mikautadze Davitashvili Kvaratskhelia Chakvetadze Zivzivadze Kvilitaia Lochoshvili Mamardashvili Tsitaishvili Kashia Kvekveskiri Shengelia',
ISR:'Cohen Levi Mizrahi Peretz Biton Dahan Avraham Friedman Malka Azoulay Katz Yosef David Amar Ohayon Hadad Gabay Ben-David Abu Haziza',
MAR:'Benali El_Idrissi Bennani Amrani Tazi Alaoui Berrada El_Amrani Chraibi Bouzid El_Fassi Benjelloun Lahlou Ouahbi Saidi Haddad El_Mansouri Belhaj Rahimi Zerouali Kharbouch Akhomach Ezzalzouli El_Khannouss Bounou',
ALG:'Belkacem Bensaïd Boudjema Haddad Mansouri Cherif Hamidi Bouzidi Zerrouki Meziani Saadi Kaci Larbi Touati Messaoudi Rahmani Ferhat Djebbar Benlamri Amoura Chaïbi Aouar',
TUN:'Ben_Romdhane Jaziri Sliti Talbi Meriah Abdi Chaalali Ben_Slimane Maaloul Hannachi Trabelsi Mathlouthi Bouguerra Gharbi Jemal Ben_Amor Khenissi Dräger Achouri Rekik',
EGY:'Hassan Ibrahim Abdelaziz Fathy Sobhi Gaber Hamdy Kamal Mostafa Ashraf Fahmy Mansour Saber Ragab Attia Nabil Shokry Zizo Fattouh Elneny Abdelmonem',
KSA:'Al-Dawsari Al-Shehri Al-Faraj Al-Ghannam Al-Bulaihi Al-Owais Kanno Al-Malki Al-Buraikan Al-Najei Al-Shahrani Al-Tambakti Al-Hamdan Al-Abed Al-Qahtani Al-Otaibi Al-Harbi',
QAT:'Al-Haydos Afif Ali Hatem Khoukhi Hassan Boudiaf Barsham Al-Rawi Madibo Abdulsalam Mendes Al-Ahrak Waad Muneer Salman',
UAE:'Mabkhout Al-Ghassani Lima Canedo Al-Mansoori Al-Hammadi Shahin Khamis Ramadan Al-Attas Juma Al-Dhaheri Abdulrahman Hassan Pimenta',
OMA:'Al-Habsi Al-Mukhaini Al-Yahyaei Al-Ghassani Al-Busaidi Fawaz Saleh Al-Saadi Al-Khaldi Al-Mandhar Al-Alawi Al-Rushaidi Al-Muqbali Al-Hajri',
IRQ:'Hussein Ali Mohammed Hamid Saleh Jasim Kareem Natiq Abbas Adnan Bayesh Tariq Sulaka Iqbal Rasan Bahjat',
JOR:'Al-Tamari Olwan Al-Naimat Al-Rashdan Abu_Laila Al-Arab Haddad Abu_Hashish Al-Rawabdeh Nasib Ayed Bani_Attiah Al-Mardi Saadeh',
SEN:'Diallo Ndiaye Diop Sarr Gueye Sow Faye Fall Mbaye Ba Cissé Seck Thiam Diouf Niang Mendy Camara Dieng Badji Diatta Sagna Ndao Diatta Jakobs Gomis',
CIV:'Kouassi Koné Traoré Coulibaly Bamba Ouattara Diomandé Yao Kouamé Konan Touré Doumbia Sangaré Aké N\'Guessan Boni Kacou Seri Fofana Diakité Singo Agbadou',
CMR:'Mballa Nkomo Ebanga Fotso Tchakounté Ngono Atangana Essomba Mbida Abena Ndzana Kana Tolo Ondoa Ewane Mbarga Owona Toko Nkoudou Ngamaleu Wooh',
MLI:'Traoré Keïta Diarra Coulibaly Touré Doumbia Sissoko Dembélé Konaté Camara Diallo Haïdara Samassékou Bissouma Kouyaté Sacko Dieng Niakaté',
GUI:'Camara Bah Diallo Sylla Kanté Soumah Touré Keïta Kouyaté Guilavogui Conté Sow Cissé Traoré Fofana Bangoura',
BFA:'Traoré Ouédraogo Zongo Sawadogo Kaboré Compaoré Bandé Tapsoba Dayo Kaboré Kouanda Yago Touré Simporé Sangaré Guira',
COD:'Mbemba Bakambu Wissa Kakuta Masuaku Kalulu Mukau Kayembe Tshibola Elia Mbuku Banza Mayele Moutoussamy Tuanzebe Kapuadi Wan-Bissaka Batubinsika',
NGA:'Okafor Okonkwo Adeyemi Balogun Eze Nwosu Okoro Obi Adebayo Ogunleye Chukwu Ibrahim Musa Bello Abubakar Uche Okeke Nnamdi Akinola Oyelaran Babatunde Adewale Onuoha Nwabali Osayi',
GHA:'Mensah Owusu Boateng Asante Osei Appiah Amankwah Addo Agyemang Ofori Danso Sarpong Asamoah Kyereh Acheampong Ansah Frimpong Opoku Badu Annan Yeboah Amoah Kudus Semenyo',
RSA:'Mokoena Zwane Tau Foster Williams Mudau Sithole Mbatha Appollis Modiba Ngcobo Dlamini Khumalo Nkosi Mabaso Makgopa Mvala Rayners',
JPN:'Sato Suzuki Takahashi Tanaka Watanabe Ito Yamamoto Nakamura Kobayashi Kato Yoshida Yamada Sasaki Yamaguchi Matsumoto Inoue Kimura Hayashi Shimizu Yamazaki Mori Ikeda Hashimoto Ishikawa Ogawa Okada Maeda Fujita Endo Aoki',
KOR:'Kim Lee Park Choi Jung Kang Cho Yoon Jang Lim Han Oh Seo Shin Kwon Hwang Ahn Song Hong Jeon Bae Paik Seol Yang',
IRN:'Mohammadi Hosseini Ahmadi Rezaei Karimi Moradi Jafari Ghasemi Sadeghi Rahimi Kazemi Hashemi Nouri Ebrahimi Rostami Ghorbani Mousavi Najafi Asadi Shirazi Bagheri Khalili Beiranvand Jahanbakhsh',
UZB:'Shomurodov Masharipov Urunov Abdikholikov Khamrobekov Husanov Ashurmatov Fayzullaev Nasrullaev Shukurov Sayfiev Erkinov Alikulov Yusupov Nematov Tukhtasinov',
CHN:'Wang Li Zhang Liu Chen Yang Huang Zhao Wu Zhou Xu Sun Ma Zhu Hu Guo He Lin Gao Luo Zheng Liang',
PAN:'Murillo Godoy Fajardo Bárcenas Davis Blackburn Escobar Córdoba Carrasquilla Harvey Mosquera Andrade Waterman Quintero Cummings Miller',
CRC:'Campbell Venegas Calvo Aguilera Borges Mora Vargas Chacón Sequeira Alcócer Martínez Navas Leal Galo Quirós Brenes',
HON:'Elis Lozano Quioto Palma Arboleda Najar Rodríguez Benguché Romero Maldonado García Pereira Acosta López Arriaga',
JAM:'Bailey Antonio Nicholson Lowe Bell Reid Palmer Pinnock Leigh Moore Gray Latibeaudiere Cephas Hector Burke Campbell',
HAI:'Pierrot Nazon Arcus Jérôme Bellegarde Etienne Duverger Christian Sainté Lambese Guerrier Placide Alceus Deedson Experience',
CUW:'Martina Janga Gorré Hooi Zimmerman Antonia Floranus Kuwas Room Martha Isenia Rosaria Statia Maria Leysner Celestina Pieternella Fransisca Ellis Anita Comenencia Bacuna',
SUR:'Doekhi Kasanwirjo Tjin-A-Djie Haps Abena Felida Biswane Vanwijk Nunnely Pinas Gravenbeek Esajas Lont Neslo Fer Kerk Sno Linger Karijopawiro Ramdin Mahabier Ramkisoen Sitaram Bisoen Ramsaran Brandon Wildschut',
FIJ:'Krishna Tuivuna Naqeletabua Rokotakala Dau Tuilau Waranaivalu Sauvakacolo Vakarau Radrodro Nasau Raikoti Naivalu Dunadamu',
SOL:'Lea\'alafa Totori Kaua Waita Mana Fa\'arodo Jonah Saeni Kaltack Fugui Taka Tome Rua Hatagaya',
NCL:'Gope-Fenepej Kaï Wajoka Wakanumune Haeko Hmaé Lalie Ulile Waneissi Toto Kakou Tidjite Dokunengo Sansot',
};
const words=s=>String(s||'').split(/\s+/).filter(Boolean).map(w=>w.replace(/_/g,' '));
const CULFN={es:'es',ar:'ar',fr:'fr',en:'en',ma:'arab',pt:'pt',br:'br',be:'be',nl:'nl',co:'co',ch:'ch',de:'de',mx:'latam',hr:'hr',it:'it',us:'us',jp:'jp',sn:'wfr',no:'no',uy:'uy',dk:'dk',at:'at',ir:'ir',ec:'ec',ca:'can',eg:'eg',au:'aus',dz:'arab',ng:'wen',ci:'wfr',tr:'tr',kr:'kr',py:'latam',se:'se',ua:'ua',pl:'pl',hu:'hu',wal:'wal',cd:'wfr',gr:'gr',cm:'wfr',sco:'sco',ml:'wfr',rs:'rs',sk:'sk',pa:'pa',za:'za',ve:'latam',si:'si',cl:'latam',cz:'cz',pe:'latam',cr:'latam',sa:'gulf',irl:'irl',ba:'ba',ro:'ro',uz:'uz',gulf:'gulf',tn:'arab',bf:'wfr',iq:'iq',nir:'nir',al:'al',hn:'hn',cv:'cv',jm:'jm',gh:'wen',mk:'mk',jo:'jo',is:'is',ge:'ge',fi:'fi',il:'il',bo:'latam',cw:'cw',gn:'wfr',ht:'ht',nzl:'nzl',cn:'cn',sr:'sr',mel:'mel',ncl:'ncl'};
const FNL={},LNL={};for(const k in FN)FNL[k]=words(FN[k]);for(const k in LN)LNL[k]=words(LN[k]);
/* een kleine kans op een naam uit een ander taalgebied (migratieachtergrond), passend bij het land */
const MIX={FRA:[['wfr',.16],['arab',.08]],BEL:[['wfr',.10],['arab',.07],['fr',.25]],NED:[['sr',.05],['arab',.05],['cw',.02],['wen',.02]],ENG:[['wen',.08],['jm',.05],['irl',.03]],GER:[['tr',.06],['wfr',.04],['hr',.02],['al',.02]],
  SUI:[['al',.08],['fr',.15],['it',.06],['wfr',.04]],SWE:[['ba',.04],['arab',.04],['al',.03]],NOR:[['wen',.04],['arab',.03]],DEN:[['arab',.03],['wfr',.03]],ESP:[['wfr',.04],['latam',.03]],
  POR:[['cv',.08],['br',.06],['wfr',.03]],ITA:[['wfr',.04],['br',.02],['latam',.02]],USA:[['latam',.12],['wen',.05]],CAN:[['wen',.06],['jm',.04],['fr',.10]],AUS:[['hr',.04],['gr',.04],['it',.03]],
  AUT:[['ba',.05],['tr',.04],['wfr',.03]],IRL:[['wen',.04]],SCO:[['wen',.03]]};
function pick(a,r){return a[Math.floor(r()*a.length)]}
function nameFor(code,r=Math.random,coach=false){
  const N=byCode[code];
  if(coach){
    const first=FNL[CULFN[N?.cul]],last=LNL[code];
    if(!first?.length||!last?.length)throw new RangeError('Geen naamgegevens voor deze trainersnationaliteit');
    const f=pick(first,r),l=pick(last,r);
    return code==='CHN'||code==='KOR'?l+' '+f:f+' '+l;
  }
  if(!N)return pick(FNL.nl,r)+' '+pick(LNL.NED,r);
  let fk=CULFN[N.cul]||'en',lk=code;
  for(const [k,p] of (MIX[code]||[])){if(r()<p){fk=k;// achternaam uit hetzelfde taalgebied waar mogelijk
      const alt={wfr:['SEN','CIV','MLI','CMR','GUI','COD'],arab:['MAR','ALG','TUN'],sr:['SUR'],cw:['CUW'],wen:['NGA','GHA'],jm:['JAM'],irl:['IRL'],tr:['TUR'],hr:['CRO'],al:['ALB','KOS'],fr:['FRA'],it:['ITA'],ba:['BIH'],latam:['MEX','COL','PER'],br:['BRA'],cv:['CPV'],gr:['GRE']}[k];
      if(alt)lk=pick(alt,r);break}}
  const fl=FNL[fk]||FNL.en,ll=LNL[lk]||LNL.ENG;
  const f=pick(fl,r);let l=pick(ll,r);
  if(code==='CHN'||code==='KOR')return l+' '+f; // familienaam eerst
  if((code==='BRA'||code==='POR')&&r()<.08)return f; // af en toe één naam, zoals gebruikelijk
  return f+' '+l;
}

/* ---------- verdeling van nationaliteiten per competitie ----------
   home: aandeel eigen land per divisie (0 = hoogste … 4 = wachtlijst). Inspiratie (2025/26): Premier League ±65–70%
   buitenlanders, Serie A ±60%, Bundesliga ±55%, Ligue 1 ±50%, Primeira Liga ±60%, Jupiler Pro League ±55%, Eredivisie
   ±40%, LaLiga ±40%. Lagere divisies zijn duidelijk nationaler. Buitenlanders: relatieve gewichten (spelersstromen,
   nabijheid, taal, koloniale banden). Elk land krijgt daarnaast een klein basisgewicht, zodat ook spelers uit kleine
   voetballanden overal kunnen opduiken. */
const W=s=>Object.fromEntries(s.split(/\s+/).filter(Boolean).map(t=>{const [c,v]=t.split(':');return [c,+v]}));
const MIXL={
Nederland:{home:[.60,.70,.78,.85,.88],f:W('BEL:8 MAR:7 GER:5 SUR:5 CUW:4 DEN:4 SWE:3 NOR:4 BRA:3 NGA:3 GHA:3 SRB:2 CRO:2 POL:2 JPN:3 KOR:1 MEX:1 USA:2 CPV:2 ISL:1 GRE:1 CIV:2 SEN:1 IRL:1 POR:1 ESP:1 FRA:2 ENG:1 AUS:1 KOS:1 ALB:1 TUR:2 CZE:1 AUT:1 SUI:1 FIN:1 UKR:1 HUN:1 ISR:1 COL:1 ARG:1 URU:1 IDK:0')},
Engeland:{home:[.35,.55,.70,.80,.85],f:W('FRA:8 BRA:6 ESP:6 POR:6 NED:5 BEL:5 ARG:4 SCO:5 WAL:4 IRL:5 NIR:3 GER:4 DEN:4 NOR:4 SWE:3 USA:3 COL:2 URU:2 SEN:2 NGA:3 GHA:3 CIV:3 MAR:2 EGY:1 JPN:2 KOR:1 AUS:2 CAN:2 JAM:3 ECU:2 ITA:2 SUI:2 CRO:2 SRB:1 POL:2 CZE:1 UKR:1 GRE:1 TUR:1 ISL:1 CMR:1 MLI:1 COD:1 ALG:1 MEX:1 PAR:1 NZL:1')},
Duitsland:{home:[.50,.65,.78,.85,.88],f:W('AUT:8 SUI:6 NED:5 FRA:5 DEN:4 POL:4 TUR:4 CRO:4 SRB:2 BIH:2 KOS:2 ALB:1 CZE:3 HUN:2 SWE:2 NOR:2 BEL:2 ESP:2 POR:1 BRA:3 USA:3 JPN:4 KOR:3 CAN:1 GHA:2 NGA:1 CIV:2 CMR:1 MAR:1 ALG:1 TUN:1 SEN:1 COD:1 ENG:2 ISL:1 FIN:1 UKR:2 GRE:1 SVN:1 SVK:1 GEO:1')},
Spanje:{home:[.58,.72,.82,.88,.90],f:W('ARG:8 URU:4 FRA:5 POR:4 BRA:5 COL:3 MEX:2 VEN:2 PAR:2 CHI:1 ECU:1 PER:1 BOL:1 MAR:4 SEN:2 NGA:1 GHA:2 CIV:1 CMR:1 ALG:1 ITA:1 NED:2 BEL:2 GER:2 ENG:2 CRO:2 SRB:2 SWE:1 NOR:1 DEN:1 POL:1 UKR:1 GEO:2 JPN:2 KOR:1 USA:2 CAN:1 CPV:1 GUI:1 MLI:1')},
Italië:{home:[.45,.60,.75,.84,.88],f:W('ARG:5 BRA:5 FRA:5 CRO:4 SRB:4 ALB:3 KOS:2 BIH:2 SVN:2 MKD:2 ROU:2 SUI:3 AUT:2 GER:2 POL:3 CZE:1 SVK:2 HUN:1 DEN:3 NOR:2 SWE:2 ISL:1 NED:3 BEL:3 ESP:3 POR:2 ENG:2 URU:3 COL:2 PAR:1 VEN:1 USA:2 CAN:1 MEX:1 SEN:3 NGA:2 GHA:2 CIV:2 MAR:2 ALG:1 TUN:1 CMR:2 MLI:1 GUI:1 GEO:2 TUR:1 GRE:1 UKR:1 JPN:1 KOR:1 AUS:1 NZL:1')},
Frankrijk:{home:[.55,.70,.80,.86,.90],f:W('SEN:6 CIV:6 MAR:4 ALG:5 TUN:3 CMR:4 MLI:4 GUI:3 COD:4 BFA:2 CPV:1 NGA:2 GHA:2 BEL:4 SUI:3 POR:3 ESP:2 ITA:1 GER:1 NED:1 DEN:1 NOR:1 SWE:1 CRO:1 SRB:1 POL:1 ARG:2 BRA:3 URU:1 COL:1 JPN:2 KOR:1 USA:1 CAN:1 HAI:1 JAM:1 ISL:1 GEO:1 UKR:1 NCL:1')},
België:{home:[.45,.62,.75,.84,.88],f:W('NED:8 FRA:6 MAR:4 COD:4 CMR:2 NGA:3 GHA:3 CIV:3 SEN:2 MLI:2 GUI:1 BFA:1 DEN:2 NOR:2 SWE:2 ISL:1 FIN:1 GER:2 SUI:1 AUT:1 CRO:2 SRB:2 KOS:1 ALB:1 POL:1 UKR:1 GEO:1 ISR:1 BRA:2 ARG:1 COL:1 ECU:1 JPN:4 KOR:1 USA:2 CAN:1 POR:1 ESP:1 ENG:1 CUW:1 SUR:1')},
Portugal:{home:[.40,.58,.72,.82,.86],f:W('BRA:18 ARG:3 URU:3 COL:3 VEN:1 PAR:1 ECU:1 CPV:4 GUI:2 SEN:1 NGA:2 GHA:2 CIV:1 MLI:1 MAR:1 ALG:1 ESP:3 FRA:2 BEL:1 NED:1 GER:1 ITA:1 ENG:1 SRB:1 CRO:1 POL:1 UKR:1 SWE:1 NOR:1 DEN:1 USA:1 CAN:1 MEX:1 JPN:2 KOR:1 CHN:1 AUS:1')},
};
for(const k in MIXL)delete MIXL[k].f.IDK;
const BASEW=.15; // klein basisgewicht voor elk land (ook verre, kleine voetballanden)
/* nationaliteit kiezen voor een speler bij een club in 'country' (divisie d). big: 0..1 (grote/rijke club → internationaler).
   need(code): optionele extra weging (bijv. bij het omzetten naar doelprofielen). youth: jeugdspeler (vaker eigen land). */
function pickNat(country,d,o={}){
  const r=o.r||Math.random,L=MIXL[country];
  const homeCode=LEAGUE[country];
  if(!L||!homeCode){return pick(list,r).c}
  d=Math.max(0,Math.min(4,d|0));let home=L.home[d];
  if(o.big)home=Math.max(.15,home-(o.big||0)*(o.bigRed??.18));
  if(o.youth)home=Math.min(.95,home+.22);
  const need=o.need||(()=>1);
  // eigen land
  const wHome=home*need(homeCode);
  let tot=0;const ws=[];
  const fsum=Object.values(L.f).reduce((a,b)=>a+b,0)+BASEW*list.length;
  for(const x of list){if(x.c===homeCode)continue;const w=(1-home)*((L.f[x.c]||0)+BASEW)/fsum*need(x.c);if(w>0){ws.push([x.c,w]);tot+=w}}
  // 14: de behoefte van andere landen mag het aandeel eigen spelers niet onbeperkt wegdrukken (fcap = max. factor)
  let sc=1;if(o.fcap&&tot>(1-home)*o.fcap){sc=(1-home)*o.fcap/tot;tot*=sc}
  const all=tot+wHome;let u=r()*all;if(u<wHome)return homeCode;u-=wHome;
  for(const [c,w] of ws){if((u-=w*sc)<=0)return c}
  return homeCode;
}
/* 14 (update 4): hoe gebruikelijk is een speler met nationaliteit 'nat' in de competitie van 'country' (divisie d)? Dezelfde
   verhoudingen als bij de start (MIXL): Brazilianen vooral in Portugal, Afrikanen in Frankrijk en België, Argentijnen in Spanje en Italië. */
const FSUM={};for(const k in MIXL)FSUM[k]=Object.values(MIXL[k].f).reduce((a,b)=>a+b,0);
function affinity(country,nat,d){const L=MIXL[country];if(!L||!nat||LEAGUE[country]===nat)return 0;d=Math.max(0,Math.min(4,d|0));
  return (1-L.home[d])*((L.f[nat]||0)+BASEW)/(FSUM[country]+BASEW*list.length)}
const PNG=new Set(["bo", "br", "ec", "eg", "es", "fj", "gb-nir", "gb-wls", "hr", "ht", "ir", "mx", "om", "pt", "py", "rs", "sa", "xk"]); // ingewikkelde wapens als klein PNG (96×72), de rest als SVG
const flagUrl=code=>{const N=byCode[code];return N?'./flags/'+N.f+(PNG.has(N.f)?'.png':'.svg'):''};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* vlag als klein beeldje (4:3, vaste maat via CSS .kfl); full: met landnaam */
function flag(code,full,cls){const N=byCode[code];if(!N)return '';return `<span class="kfl${cls?' '+cls:''}" title="${esc(N.n)}"><img src="${flagUrl(code)}" alt="${esc(N.n)}" loading="lazy" decoding="async"></span>${full?`<span class="kfln">${esc(N.n)}</span>`:''}`}
/* ---------- doelprofiel bij het aanmaken/omzetten (alleen dan!) ----------
   a5 = beoogd gemiddelde van de vijf beste spelers. Onderzocht met de wedstrijdmotor (seizoenen + 3.000 proefduels):
   10 ratingpunten verschil ≈ 64% verwachte score, 20 ≈ 75%, 30 ≈ 81%. Een lineaire omzetting van Elo zou de wereld
   onrealistisch uit elkaar trekken (Spanje 95, Nederland 64), daarom twee hellingen: in de top 1 punt per 35 Elo
   (kleine maar duidelijke verschillen tussen toplanden), onder Elo 1750 1 punt per 15 Elo (zwakke landen vallen sneller
   terug). De absolute top (Elo > 2000) loopt iets steiler op, zoals ook de beste spelers van de wereld (rating 95–99)
   bij de sterkste landen horen. step = ratingafstand tussen opeenvolgende spelers in de beste 14 (grote voetballanden: breder en dieper). */
const TOPMIX=Math.max(...list.map(x=>x.mix));
const STEP={5:.6,4:.8,3:1.0,2:1.3,1:1.7},DEPTH={5:34,4:30,3:26,2:22,1:18};
function a5(mix){const v=(mix>=1750?95-(TOPMIX-mix)/35:95-(TOPMIX-1750)/35-(1750-mix)/15)+Math.max(0,mix-2000)/85;return Math.round(Math.min(98.5,v)*10)/10}
for(const x of list){x.a5=a5(x.mix);x.step=STEP[x.size]||1.3;x.depth=DEPTH[x.size]||20}
function target(code,K=14){const x=byCode[code];if(!x)return [];const top=x.a5+2*x.step;return Array.from({length:K},(_,k)=>Math.max(25,Math.round((top-k*x.step)*10)/10))}
/* keuzelijst nationaliteit (filters op transfermarkt en scouting): eerst per werelddeel, daarna per land */
function natOptions(all){const o=[`<option value="all">${esc(all||'Alle nationaliteiten')}</option>`];
  for(const k of ORDER){const ns=list.filter(x=>x.k===k).sort((a,b)=>a.n.localeCompare(b.n,'nl'));
    o.push(`<optgroup label="${esc(CONF[k])}"><option value="conf:${k}">Heel ${esc(CONF[k].replace(/ \(.*\)/,''))}</option>${ns.map(x=>`<option value="${x.c}">${esc(x.n)}</option>`).join('')}</optgroup>`)}
  return o.join('')}
function natMatch(p,v){if(!v||v==='all')return true;if(!p||!p.nat)return false;if(v.startsWith('conf:'))return (byCode[p.nat]||{}).k===v.slice(5);return p.nat===v}
/* vlag naast een spelersnaam (leeg als de speler (nog) geen nationaliteit heeft) */


return {LEAGUE,byCode,flagUrl,nameFor,nations:list,pickNat};
})();
