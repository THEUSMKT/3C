O=/home/claude/work/lp/out; D=/home/claude/3c/app/public; mkdir -p $D/mascote $D/marca
enc(){ n=$1;pk=$2;s=$3;crf=$4;suf=$5
ffmpeg -y -v error -i $O/$n.mkv -filter_complex "[0]split[a][b];[a]trim=start_frame=$pk,setpts=PTS-STARTPTS[x];[b]trim=end_frame=$pk,setpts=PTS-STARTPTS[y];[x][y]concat,scale=$s:$((s*2)):flags=lanczos:in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p" -r 30 -c:v libx264 -preset veryslow -crf $crf -g 90 -profile:v high -level 4.1 -refs 4 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart -an $D/mascote/$n$suf.mp4; }
enc hero 30 832 25 ""; enc hero 30 544 26 -m
for x in "conectar 20" "criar 120" "converter 110" "cta 15"; do set -- $x; enc $1 $2 720 26 ""; enc $1 $2 480 27 -m; done
for n in hero conectar criar converter cta; do python3 -c "
from PIL import Image;import sys
i=Image.open('$O/$n.png').resize((720,720),Image.LANCZOS);i.save('$D/mascote/$n.webp',quality=80,method=6,alpha_quality=85)"; done
