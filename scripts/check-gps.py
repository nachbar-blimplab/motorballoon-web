#!/usr/bin/env python3
"""Report JPEGs that carry EXIF GPS latitude/longitude.

Usage: python3 -I scripts/check-gps.py <file-or-dir> [...]
Exit status 1 if any JPEG has GPS coordinates.
"""
import sys, struct, os
def has_gps(path):
    with open(path,'rb') as f: d=f.read(256*1024)
    if d[:2]!=b'\xff\xd8': return None
    i=2
    while i+4<=len(d):
        if d[i]!=0xff: return False
        m=d[i+1]; L=struct.unpack('>H',d[i+2:i+4])[0]
        if m==0xe1 and d[i+4:i+10]==b'Exif\0\0':
            t=d[i+10:i+2+L]; e='<' if t[:2]==b'II' else '>'
            off=struct.unpack(e+'I',t[4:8])[0]; n=struct.unpack(e+'H',t[off:off+2])[0]
            for k in range(n):
                tag,typ,cnt,val=struct.unpack(e+'HHII',t[off+2+12*k:off+14+12*k])
                if tag==0x8825:
                    g=val; gn=struct.unpack(e+'H',t[g:g+2])[0]
                    tags=[struct.unpack(e+'H',t[g+2+12*j:g+4+12*j])[0] for j in range(gn)]
                    return any(x in (2,4) for x in tags)  # has lat or lon
            return False
        if m==0xda: return False
        i+=2+L
    return False
yes = tot = 0
def check(path):
    global yes, tot
    tot += 1
    try:
        r = has_gps(path)
    except Exception as ex:
        r = None
        print("ERR", path, ex)
    if r:
        yes += 1
        print(path)
for arg in sys.argv[1:]:
    if os.path.isfile(arg):
        check(arg)
    for root, _, fs in os.walk(arg):
        for fn in fs:
            if fn.lower().endswith((".jpg", ".jpeg")):
                check(os.path.join(root, fn))
print(f"{yes} of {tot} JPEGs have GPS lat/lon")
sys.exit(1 if yes else 0)
