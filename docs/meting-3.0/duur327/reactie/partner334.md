# Wanneer mag ik nog reageren?

Ga naar **Kalender → Agenda → Acties** of **Transfers → Clubrelaties**. Je kunt op de laatste dag nog antwoorden. Als je zonder antwoord doorgaat, vervalt het aanbod. Bij een voorstel om te verlengen loopt de oude overeenkomst door tot de afgesproken einddatum.

## Kalender

Voor een lopend voorstel van De Graafschap bleef de clubkaart op dag 7 open terwijl de agenda geen antwoord meer vroeg. De termijn kwam alleen uit de brief. De agenda leest nu de actuele uitnodiging zelf. Dat werkt ook na het opruimen van de post. De laatste dag stopt doorspoelen, de betreffende club is zichtbaar en het spel kan rechtstreeks naar de samenwerking. Bij een apart eigenaarskantoor ga je naar de clubrelaties van dat kantoor. Een zelf verzonden voorstel vraagt geen antwoord van de afzender.

In de [mobiele test](../../../../tests/partneragenda49.py) zag PSV het aanbod van AZ zonder de oorspronkelijke brief. Na afwijzing verdween de actie en bleef het antwoord bewaard op dezelfde dag. De [kernproef](../../../../tests/clubpartners49.test.mjs) omvat ook intrekking, verlenging, verlies van bevoegdheid, dezelfde eigenaar en de verkeerde werkgever.

## Voorgestelde spelers

- PSV kreeg van Arsenal een tip over Morgan Wood. Na **Volgen** kwam Reece Hill in beeld. Zo waren er in hetzelfde gesprek zeven namen te vinden. Volgen houdt nu de naam vast zolang de relevante omstandigheden hetzelfde zijn. Verwijderen en laden geven daardoor geen nieuwe aanbeveling. Het volgen van een speler blijft wel zinvol voor de eigen zoeklijst.
- Beveren sprak over het huren van Sem Hoekstra bij N.E.C. Volendam wilde op hetzelfde moment Ismaïla Ngono van Beveren huren. Toen Ngono vertrok moest Beveren opnieuw kijken naar geld, de selectie en de wil van de speler. Daarbij werd de eerder besproken tip vergeten. De controle gebruikt nu dezelfde geldigheid bij de eerste en de volgende afweging. In de [proef met twee gekozen contacten](../../../../tests/partnertip49.test.mjs) konden beide voorstellen daardoor op dezelfde dag worden verwerkt. Andere afspraken kunnen nog steeds worden afgewezen.

## Afspraken met een trainer

Na zes andere trainers kon een speler zich een vroegere menselijke trainer nog herinneren terwijl een computertrainer met dezelfde voorgeschiedenis vergeten was. De [vijf meest recente herinneringen](../../../../tests/trainergeheugen49.test.mjs) gelden nu voor beiden. Bij een oude opgeslagen carrière houdt het spel voor gelijke jaartallen de nog bekende onderlinge volgorde aan.

Een persoonlijke belofte bij een [wintertransfer](../../../../tests/spelersbelofte49.test.mjs) verviel bij de opvolging door een andere trainer en kon onbedoeld herleven als de eerste trainer vóór de transfer terugkwam. Net als bij een voorcontract bewaart het spel het vervallen van de belofte. Een toezegging van de eigenaar blijft bij de juiste club. Bij een oude carrière kan het spel een andere trainer op de dag van laden nog herkennen. Een eerdere wisseling én terugkeer waarvan geen spoor is bewaard kan het niet achteraf vaststellen.
