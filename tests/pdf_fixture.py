"""Generate original synthetic 3-page PDF (page 2 blank). No dependencies."""
import pathlib,sys
p=pathlib.Path(sys.argv[1])
objects=[
b'<< /Type /Catalog /Pages 2 0 R >>',
b'<< /Type /Pages /Kids [3 0 R 4 0 R 5 0 R] /Count 3 >>',
*[f'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 300] /Resources << /Font << /F1 9 0 R >> >> /Contents {6+i} 0 R >>'.encode() for i in range(3)],
]
for data in [b'BT /F1 14 Tf 30 250 Td (Synthetic page one 25 V) Tj ET',b'',b'BT /F1 14 Tf 30 250 Td (Synthetic page three 98.2 percent) Tj ET']:
 objects.append(b'<< /Length '+str(len(data)).encode()+b' >>\nstream\n'+data+b'\nendstream')
objects.append(b'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>')
out=bytearray(b'%PDF-1.4\n'); offsets=[0]
for i,o in enumerate(objects,1):
 offsets.append(len(out));out+=str(i).encode()+b' 0 obj\n'+o+b'\nendobj\n'
xref=len(out);out+=f'xref\n0 {len(offsets)}\n0000000000 65535 f \n'.encode()
for x in offsets[1:]:out+=f'{x:010d} 00000 n \n'.encode()
out+=f'trailer\n<< /Size {len(offsets)} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n'.encode()
p.write_bytes(out)
