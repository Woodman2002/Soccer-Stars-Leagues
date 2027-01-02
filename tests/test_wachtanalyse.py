"""Controleer de toewijzing aan een klasse los van het gespeelde seizoen."""
import unittest
from tools import wachtanalyse as wa


def record(d, **kwargs):
    return dict(d=d, pending=False, closed=False, withdrawn=False) | kwargs


class AdmissionTests(unittest.TestCase):
    def test_vacancy_is_not_a_late_arrival(self):
        self.assertEqual(wa.admission(record(4), record(3)), 'doorgeschoven naar divisie 4')
        self.assertEqual(wa.admission(record(4), record(4)), 'toegelaten')

    def test_later_arrival_and_missing_observation(self):
        self.assertEqual(wa.admission(record(3), record(3)), 'later ingestroomd')
        self.assertEqual(wa.admission(record(2), None), 'later ingestroomd')
        with self.assertRaises(ValueError):
            wa.admission(record(4), None)

    def test_exclusion_even_before_scheduling(self):
        self.assertEqual(wa.admission(record(4), record(4, pending=True)), 'gemist')
        self.assertEqual(wa.admission(record(2), record(4, closed=True)), 'gemist')
        self.assertEqual(wa.admission(record(4), record(4, withdrawn=True)), 'gemist')

    def test_only_the_following_year_is_a_direct_recovery(self):
        previous = [{'seizoen': 4, 'gemist': 1}]
        self.assertTrue(wa.recovered(previous, 5, 'toegelaten'))
        self.assertTrue(wa.recovered(previous, 5, 'doorgeschoven naar divisie 4'))
        self.assertFalse(wa.recovered(previous, 5, 'gemist'))
        self.assertFalse(wa.recovered(previous, 7, 'toegelaten'))
        self.assertFalse(wa.recovered([], 1, 'toegelaten'))
