"""以第五版入庫的 OFL 字型重建全部三個字型分檔。"""
import json
import subprocess
import sys
from pathlib import Path
from io import BytesIO
from fontTools import subset
from fontTools.ttLib import TTFont, woff2

ROOT = Path(__file__).resolve().parents[2]
SOURCE = '3dab71b5a8c201a1a9f9c2bddc0a87bae9f7f209'

def original(name):
    return subprocess.check_output(['git', 'show', f'{SOURCE}:{name}'], cwd=ROOT)

def codec(data, js):
    return subprocess.run(['node','-e', 'const z=require("node:zlib"),b=require("node:fs").readFileSync(0);process.stdout.write('+js+')'],
                          input=data,check=True,stdout=subprocess.PIPE).stdout

class NodeBrotli:
    """Use the installed Node Brotli codec if the Python binding is absent."""
    MODE_FONT = 2
    @staticmethod
    def compress(data, mode):
        assert mode == 2
        return codec(data, 'z.brotliCompressSync(b,{params:{[z.constants.BROTLI_PARAM_MODE]:z.constants.BROTLI_MODE_FONT,[z.constants.BROTLI_PARAM_QUALITY]:11}})')
    class Decompressor:
        done = False
        def process(self, data, output_buffer_limit):
            assert not self.done and output_buffer_limit > 0
            result=codec(data, 'z.brotliDecompressSync(b,{maxOutputLength:'+str(int(output_buffer_limit))+'})')
            self.done=True
            return result
        def is_finished(self):
            return self.done

if __name__ == '__main__':
    woff2.brotli = NodeBrotli
    woff2.haveBrotli = True

# Partition the existing OFL font, preserving every character in the source.
src=original('bird-heavy.woff2')
out=Path(sys.argv[1]) if len(sys.argv)>1 else ROOT
out.mkdir(exist_ok=True, parents=True)
codes=set(TTFont(BytesIO(src)).getBestCmap())
entries=json.loads(original('tips.js').decode('utf8').split('=',1)[1].strip().rstrip(';'))
labels='快樂抽一個翻找長期目標標準鳥生活我的收藏想要聽原檔收錄與使用說明共則加入查清除篩選只看內容分享人設立動作卡片來自目前其他所有未知沒有提示隨機點這裡加入手機畫面日誌'
card=''.join(''.join([t['title'],t['name'],t['category'],t['episode']]+[a[0] for a in t.get('places',[])+t.get('links',[])]) for t in entries)
ui=codes & (set(range(32,127))|set(map(ord,labels+''.join(t['category'] for t in entries))))
cards=(codes & set(map(ord,card)))-ui
other=codes-ui-cards
written=set()
for file,subset_codes in [('bird-ui',ui),('bird-heavy',cards),('bird-extra',other)]:
    face=TTFont(BytesIO(src),recalcTimestamp=False)
    opt=subset.Options()
    opt.name_IDs=['*']
    opt.name_languages=['*']
    ss=subset.Subsetter(options=opt)
    ss.populate(unicodes=subset_codes)
    ss.subset(face)
    output=out/(file+'.woff2')
    face.flavor='woff2'
    face.save(output)
    cmap=set(TTFont(output).getBestCmap())
    assert cmap==subset_codes and not written & cmap
    written.update(cmap)
    print(file,len(cmap),output.stat().st_size)
assert written==codes
