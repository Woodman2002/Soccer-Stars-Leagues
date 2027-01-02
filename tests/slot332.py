"""Een deelmeting, afwijkende versie of experimentele controle telt nooit als tien jaar."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
import sys
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
import slot332 as final


class Eindcontrole(unittest.TestCase):
    def test_incompleet(self):
        full=dict(year=11,day=0,years=[dict(year=i) for i in range(1,11)],build='x',seed=23901)
        source=dict(build='x',seed=23901,journaal332=True,opstellingen=True)
        final.validate(full,source)
        for partial in [dict(year=10),dict(seed=7),dict(build='y'),dict(ingreep='zonder-partners'),
                        dict(years=full['years'][:-1]),dict(years=full['years'][::-1]),dict(day=1)]:
            with self.assertRaises(AssertionError):
                final.validate(full|partial,source)
        for change in [dict(opstellingen=False),dict(journaal332=False),dict(ingreep='zonder-tips')]:
            with self.assertRaises(AssertionError):
                final.validate(full,source|change)

    def test_bundels(self):
        with TemporaryDirectory() as d:
            folder=Path(d)
            archive=folder/'test.zip'
            with ZipFile(archive,'w') as z:
                z.writestr('index.html',b'')
                for k,v in final.scripts.items():
                    (folder/v).parent.mkdir(exist_ok=True)
                    (folder/v).write_text(k)
                    z.write(folder/v,v)
            self.assertEqual(len(final.stamp(folder,archive)),3)
            for k,v in final.scripts.items():
                (folder/v).write_text(k+'!')
                with self.assertRaises(AssertionError):
                    final.stamp(folder,archive)
                (folder/v).write_text(k)


if __name__=='__main__':
    unittest.main()
