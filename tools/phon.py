import torch,pickle,types,subprocess,os,tempfile
class U(pickle.Unpickler):
    def find_class(s,m,n):
        if (m,n)==('collections','OrderedDict') or (m=='torch._utils' and n in('_rebuild_tensor_v2','_rebuild_parameter')) or (m=='torch' and n.endswith('Storage')): return super().find_class(m,n)
        raise pickle.UnpicklingError(f'refusé {m}.{n}')
safe=types.ModuleType('safe');safe.Unpickler=U;safe.load=lambda f,**k:U(f,**k).load();safe.__dict__.update(Pickler=pickle.Pickler,UnpicklingError=pickle.UnpicklingError,loads=None)
_l=torch.load
torch.load=lambda f,map_location=None,**k:_l(f,map_location=map_location,pickle_module=safe,weights_only=False)
import allosaurus.audio,allosaurus.am.utils
from allosaurus.app import read_recognizer
M=read_recognizer('uni2005')
def phones(w,lang='arb',emit=1.0):
    t=os.path.join(tempfile.gettempdir(),f'phon{os.getpid()}.wav');subprocess.run(['ffmpeg','-v','error','-y','-i',w,'-af','apad=pad_dur=0.2','-ar','16000','-ac','1',t]);return M.recognize(t,lang,emit=emit)
