// Pure-JS ISO 18004 QR Code Generator (Versions 1-12, Error Correction Level M, Byte Mode) + EMVCo QRIS Builder
(function(global){
  // GF(256) with primitive polynomial 0x11d (285)
  const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
  for(let i=0,x=1;i<255;i++){EXP[i]=x;LOG[x]=i;x<<=1;if(x&256)x^=285;}
  for(let i=255;i<512;i++)EXP[i]=EXP[i-255];
  const gfMul=(a,b)=>(a&&b)?EXP[LOG[a]+LOG[b]]:0;

  function rsGenPoly(deg){
    let p=[1];
    for(let i=0;i<deg;i++){
      const nxt=new Array(p.length+1).fill(0);
      for(let j=0;j<p.length;j++){nxt[j]^=p[j];nxt[j+1]^=gfMul(p[j],EXP[i]);}
      p=nxt;
    }
    return p;
  }
  function rsEncode(data,ecLen){
    const gen=rsGenPoly(ecLen),res=new Uint8Array(data.length+ecLen);
    res.set(data);
    for(let i=0;i<data.length;i++){
      const c=res[i];
      if(c)for(let j=0;j<gen.length;j++)res[i+j]^=gfMul(gen[j],c);
    }
    return res.slice(data.length);
  }

  // Version tables for EC Level M: [totalDataBytes, ecBytesPerBlock, g1Blocks, g1Data, g2Blocks, g2Data]
  const VER_M={
    1:[16,10,1,16,0,0],2:[28,16,1,28,0,0],3:[44,26,1,44,0,0],4:[64,18,2,32,0,0],
    5:[86,24,2,43,0,0],6:[108,16,4,27,0,0],7:[124,18,4,31,0,0],8:[154,22,2,38,2,39],
    9:[182,22,3,36,2,37],10:[216,26,4,43,1,44],11:[254,30,1,50,4,51],12:[290,22,6,36,2,37]
  };
  const ALIGN={1:[],2:[6,18],3:[6,22],4:[6,26],5:[6,30],6:[6,34],7:[6,22,38],8:[6,24,42],9:[6,26,46],10:[6,28,50],11:[6,30,54],12:[6,32,58]};
  const VER_INFO={7:0x07C94,8:0x085BC,9:0x09A99,10:0x0A4D3,11:0x0BBF6,12:0x0C762};
  // Format info for EC Level M (00) + mask 0..7, already masked with 101010000010010 (0x5412)
  const FMT_M=[0x5412,0x5125,0x5E7C,0x5B4B,0x45F9,0x40CE,0x4F97,0x4AA0];

  function encodeData(bytes){
    let ver=1;
    while(ver<=12){
      const hdrBits=4+(ver>=10?16:8);
      const cap=VER_M[ver][0];
      if(Math.ceil((hdrBits+bytes.length*8)/8)<=cap)break;
      ver++;
    }
    if(ver>12)ver=12;
    const [totalData,ecPer,g1b,g1d,g2b,g2d]=VER_M[ver];
    const bits=[];
    const push=(val,len)=>{for(let i=len-1;i>=0;i--)bits.push((val>>i)&1);};
    push(0b0100,4); // Byte mode
    push(bytes.length,ver>=10?16:8);
    for(const b of bytes)push(b,8);
    const maxBits=totalData*8;
    for(let i=0;i<4&&bits.length<maxBits;i++)bits.push(0);
    while(bits.length%8)bits.push(0);
    const cw=[];
    for(let i=0;i<bits.length;i+=8){
      let v=0;for(let j=0;j<8;j++)v=(v<<1)|bits[i+j];cw.push(v);
    }
    const pads=[0xEC,0x11];let pi=0;
    while(cw.length<totalData)cw.push(pads[pi++%2]);

    const blocks=[],ecBlocks=[];
    let idx=0;
    for(let i=0;i<g1b;i++){const d=cw.slice(idx,idx+g1d);idx+=g1d;blocks.push(d);ecBlocks.push(rsEncode(d,ecPer));}
    for(let i=0;i<g2b;i++){const d=cw.slice(idx,idx+g2d);idx+=g2d;blocks.push(d);ecBlocks.push(rsEncode(d,ecPer));}

    const out=[];
    const maxD=Math.max(g1d,g2d);
    for(let i=0;i<maxD;i++)for(const b of blocks)if(i<b.length)out.push(b[i]);
    for(let i=0;i<ecPer;i++)for(const b of ecBlocks)out.push(b[i]);
    return {ver,codewords:out};
  }

  function buildMatrix(text){
    const bytes=new TextEncoder().encode(text);
    const {ver,codewords}=encodeData(bytes);
    const size=ver*4+17;
    const mod=Array.from({length:size},()=>new Int8Array(size).fill(-1));
    const fn=Array.from({length:size},()=>new Uint8Array(size));
    const set=(r,c,v,isFn=true)=>{if(r>=0&&r<size&&c>=0&&c<size){mod[r][c]=v?1:0;if(isFn)fn[r][c]=1;}};

    const finder=(r0,c0)=>{
      for(let r=-1;r<=7;r++)for(let c=-1;c<=7;c++){
        const rr=r0+r,cc=c0+c;
        if(rr<0||rr>=size||cc<0||cc>=size)continue;
        const on=(r>=0&&r<=6&&c>=0&&c<=6)&&(r===0||r===6||c===0||c===6||(r>=2&&r<=4&&c>=2&&c<=4));
        set(rr,cc,on,true);
      }
    };
    finder(0,0);finder(0,size-7);finder(size-7,0);

    // Alignment patterns
    const pos=ALIGN[ver];
    for(const r of pos)for(const c of pos){
      if(fn[r][c])continue;
      for(let dr=-2;dr<=2;dr++)for(let dc=-2;dc<=2;dc++){
        const on=Math.abs(dr)===2||Math.abs(dc)===2||(dr===0&&dc===0);
        set(r+dr,c+dc,on,true);
      }
    }

    // Timing patterns
    for(let i=8;i<size-8;i++){
      if(!fn[6][i])set(6,i,i%2===0,true);
      if(!fn[i][6])set(i,6,i%2===0,true);
    }
    set(size-8,8,1,true); // Dark module

    // Reserve format & version info areas
    for(let i=0;i<9;i++){
      if(!fn[8][i])set(8,i,0,true);
      if(!fn[i][8])set(i,8,0,true);
    }
    for(let i=0;i<8;i++){
      if(!fn[8][size-1-i])set(8,size-1-i,0,true);
      if(!fn[size-1-i][8])set(size-1-i,8,0,true);
    }
    if(ver>=7){
      const vi=VER_INFO[ver];
      for(let i=0;i<18;i++){
        const b=(vi>>i)&1,r=Math.floor(i/3),c=size-11+(i%3);
        set(r,c,b,true);set(c,r,b,true);
      }
    }

    // Place data bits
    const allBits=[];
    for(const cw of codewords)for(let i=7;i>=0;i--)allBits.push((cw>>i)&1);
    let bi=0,up=true;
    for(let col=size-1;col>0;col-=2){
      if(col===6)col--;
      for(let i=0;i<size;i++){
        const row=up?size-1-i:i;
        for(let dc=0;dc<2;dc++){
          const c=col-dc;
          if(!fn[row][c]){
            mod[row][c]=bi<allBits.length?allBits[bi++]:0;
          }
        }
      }
      up=!up;
    }

    // Evaluate 8 mask patterns
    const maskFn=[
      (r,c)=>(r+c)%2===0,
      (r)=>r%2===0,
      (_,c)=>c%3===0,
      (r,c)=>(r+c)%3===0,
      (r,c)=>(Math.floor(r/2)+Math.floor(c/3))%2===0,
      (r,c)=>((r*c)%2+(r*c)%3)===0,
      (r,c)=>(((r*c)%2+(r*c)%3)%2)===0,
      (r,c)=>(((r+c)%2+(r*c)%3)%2)===0
    ];
    let bestMask=0,bestScore=1e9,bestGrid=null;
    for(let m=0;m<8;m++){
      const g=mod.map((row,r)=>row.map((v,c)=>fn[r][c]?v:(v^(maskFn[m](r,c)?1:0))));
      // Apply format bits
      const fmt=FMT_M[m];
      for(let i=0;i<15;i++){
        const b=(fmt>>i)&1;
        if(i<6)g[i][8]=b;else if(i<8)g[i+1][8]=b;else g[size-15+i][8]=b;
        if(i<8)g[8][size-1-i]=b;else if(i<9)g[8][7]=b;else g[8][14-i]=b;
      }
      // Score penalty
      let sc=0;
      for(let r=0;r<size;r++){
        let run=1;
        for(let c=1;c<size;c++){
          if(g[r][c]===g[r][c-1])run++;else{if(run>=5)sc+=3+(run-5);run=1;}
        }
        if(run>=5)sc+=3+(run-5);
      }
      for(let c=0;c<size;c++){
        let run=1;
        for(let r=1;r<size;r++){
          if(g[r][c]===g[r-1][c])run++;else{if(run>=5)sc+=3+(run-5);run=1;}
        }
        if(run>=5)sc+=3+(run-5);
      }
      for(let r=0;r<size-1;r++)for(let c=0;c<size-1;c++){
        const s=g[r][c]+g[r][c+1]+g[r+1][c]+g[r+1][c+1];
        if(s===0||s===4)sc+=3;
      }
      if(sc<bestScore){bestScore=sc;bestMask=m;bestGrid=g;}
    }
    return {size,grid:bestGrid,ver,mask:bestMask};
  }

  function qrSvg(text,px=220){
    const {size,grid}=buildMatrix(text);
    const q=2; // quiet zone modules
    const full=size+q*2;
    let d='';
    for(let r=0;r<size;r++){
      for(let c=0;c<size;c++){
        if(grid[r][c])d+=`M${c+q},${r+q}h1v1h-1z`;
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${full} ${full}" width="${px}" height="${px}" shape-rendering="crispEdges" role="img" aria-label="Kode QR Pembayaran"><rect width="${full}" height="${full}" fill="#ffffff"/><path d="${d}" fill="#121316"/></svg>`;
  }

  // EMVCo QRIS Payload Builder with CRC-16/CCITT-FALSE
  function crc16(str){
    let crc=0xFFFF;
    for(let i=0;i<str.length;i++){
      crc^=str.charCodeAt(i)<<8;
      for(let j=0;j<8;j++)crc=(crc&0x8000)?((crc<<1)^0x1021):(crc<<1);
      crc&=0xFFFF;
    }
    return crc.toString(16).toUpperCase().padStart(4,'0');
  }
  const tlv=(tag,val)=>tag+String(val.length).padStart(2,'0')+val;

  function buildQrisPayload(orderId,amount){
    const mai=tlv('00','ID.CO.QRIS.WWW')+tlv('01','9360091400001234567')+tlv('02','ID1026009841234')+tlv('03','UMI');
    const add=tlv('01',orderId);
    const body=tlv('00','01')+tlv('01','12')+tlv('26',mai)+tlv('52','5533')+tlv('53','360')+tlv('54',String(Math.round(amount)))+tlv('58','ID')+tlv('59','GUN SERVICE RAJABASA')+tlv('60','BANDAR LAMPUNG')+tlv('61','35144')+tlv('62',add)+'6304';
    return body+crc16(body);
  }

  global.QR={svg:qrSvg,matrix:buildMatrix,qrisPayload:buildQrisPayload};
})(window);
