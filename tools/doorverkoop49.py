"""Reken de aanspraak op doorverkoop onafhankelijk uit in hele euro's."""


def aandeel(verkoop, aankoop, percentage, eenheid):
    if eenheid not in (1, 1000):
        raise ValueError('Onbekende afronding bij doorverkoop')
    if not all(isinstance(v, int) and v >= 0 for v in (verkoop, aankoop, percentage)) or percentage > 100:
        raise ValueError('Controleer beide transfersommen en het percentage')
    winst = max(0, verkoop - aankoop)
    return eenheid * ((winst * percentage + 50 * eenheid) // (100 * eenheid))
