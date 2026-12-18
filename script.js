(() => {
  const $ = (id) => document.getElementById(id);
  const type = $("qrType"), canvas = $("qrCanvas"), placeholder = $("placeholder");
  const status = $("status"), download = $("downloadBtn"), size = $("qrSize");
  let hasCode = false, currentContent = "", generation = 0, logoData = null, logoImage = null;\n  let libraryPromise;\n  function loadQrLibrary() {\n    if (window.QRCode && typeof window.QRCode.toCanvas === 'function') return Promise.resolve(window.QRCode);\n    if (libraryPromise) return libraryPromise;\n    const sources = ['https://cdn.jsdelivr.net/npm/qrcode@1.5.4/build/qrcode.min.js','https://unpkg.com/qrcode@1.5.4/build/qrcode.min.js'];\n    libraryPromise = (async () => {\n      for (const src of sources) {\n        try { await new Promise((resolve,reject) => { const s=document.createElement('script'); s.src=src; s.async=true; s.onload=resolve; s.onerror=()=>reject(new Error('CDN load failed')); document.head.append(s); });\n          if (window.QRCode && typeof window.QRCode.toCanvas === 'function') return window.QRCode;\n        } catch (_) {}\n      }\n      libraryPromise=null; throw new Error('QR library could not load. Check your internet connection and try again.');\n    })();\n    return libraryPromise;\n  }
  $("year").textContent = new Date().getFullYear();

  const fields = {
    url: [['url','Website address','https://example.com','url']],
    text: [['text','Your text','Type anything you want to share...','textarea']],
    phone: [['phone','Phone number','+880 1XXXXXXXXX','tel']],
    wifi: [['ssid','Network name (SSID)','Wi-Fi name'],['password','Wi-Fi password','Password','text'],['security','Security','', 'select', [['WPA','WPA / WPA2 / WPA3'],['WEP','WEP'],['nopass','No password']]],['hidden','Hidden network','','checkbox']],
    email: [['to','Email address','hello@example.com','email'],['subject','Subject','Hello'],['body','Message','Write a message...','textarea']],
    sms: [['number','Phone number','+880 1XXXXXXXXX','tel'],['body','Message','Your SMS message...','textarea']],
    whatsapp: [['number','WhatsApp number','8801XXXXXXXXX (country code, no +)','tel'],['body','Prefilled message (optional)','Hello!','textarea']],
    contact: [['first','First name','First name'],['last','Last name','Last name'],['phone','Phone number','+880 1XXXXXXXXX','tel'],['email','Email','name@example.com','email'],['org','Organization (optional)','Company'],['title','Job title (optional)','Job title'],['url','Website (optional)','https://example.com','url'],['street','Street (optional)','Street address'],['city','City (optional)','City'],['country','Country (optional)','Country']],
    location: [['lat','Latitude','23.8103','number'],['lon','Longitude','90.4125','number'],['label','Place name (optional)','E.g. My shop']],
    event: [['title','Event title','My event'],['start','Start date & time','','datetime-local'],['end','End date & time','','datetime-local'],['location','Location (optional)','Venue'],['details','Description (optional)','Event details','textarea']],
    facebook: [['url','Facebook profile or page URL','https://facebook.com/yourpage','url']],
    instagram: [['url','Instagram profile URL','https://instagram.com/username','url']],
    youtube: [['url','YouTube channel or video URL','https://youtube.com/@channel','url']],
    tiktok: [['url','TikTok profile URL','https://tiktok.com/@username','url']],
    linkedin: [['url','LinkedIn profile or page URL','https://linkedin.com/in/username','url']],
    telegram: [['url','Telegram username or link','https://t.me/username','url']],
    x: [['url','X profile URL','https://x.com/username','url']],
    website: [['url','Website or profile URL','https://example.com','url']],
    bitcoin: [['address','Bitcoin wallet address','Your BTC address'],['amount','Amount in BTC (optional)','0.001','number'],['message','Message (optional)','Payment for...']],
    paypal: [['url','PayPal.me or payment link','https://paypal.me/yourname','url']],
    upi: [['upi','UPI ID','name@bank'],['name','Payee name','Your name'],['amount','Amount (optional)','100','number'],['message','Note (optional)','Payment']],
    review: [['placeid','Google Place ID','ChIJ...'],['business','Business name','Your business name']],
    app: [['android','Android app URL','https://play.google.com/store/apps/details?id=...','url'],['ios','iOS App Store URL (optional)','https://apps.apple.com/app/...','url']]
  };

  function addField(def) {
    const [id,label,placeholderText,kind='text',choices] = def;
    const wrap = document.createElement('div');
    if (kind === 'checkbox') {
      const lab = document.createElement('label'); lab.className='check-row';
      const input=document.createElement('input'); input.type='checkbox'; input.id='f_'+id;
      lab.append(input,document.createTextNode(' '+label)); wrap.append(lab);
    } else {
      const lab=document.createElement('label'); lab.htmlFor='f_'+id; lab.textContent=label; wrap.append(lab);
      let input;
      if (kind==='textarea') { input=document.createElement('textarea'); input.rows=3; }
      else if (kind==='select') { input=document.createElement('select'); choices.forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;input.append(o);}); }
      else { input=document.createElement('input'); input.type=kind; }
      input.id='f_'+id; input.placeholder=placeholderText || ''; input.autocomplete='off';
      wrap.append(input);
    }
    $('dynamicFields').append(wrap);
  }
  function showFields() {
    $('dynamicFields').replaceChildren();
    (fields[type.value] || fields.url).forEach(addField);
    const note=document.createElement('p'); note.className='field-help';
    note.textContent = type.value==='wifi' ? 'Anyone who scans this code may be able to join your Wi-Fi network.' :
      type.value==='contact' ? 'Creates a vCard contact that compatible phones can save.' :
      type.value==='event' ? 'Creates a calendar event (iCalendar format).' :
      type.value==='bitcoin' ? 'Creates a Bitcoin payment URI. Check the address and amount carefully.' :
      type.value==='upi' ? 'Creates a UPI payment URI. Availability depends on the scanner and payment app.' :
      type.value==='review' ? 'Creates a Google review link using your Place ID.' :
      type.value==='app' ? 'Creates a link to your app download page.' :
      'Your information is encoded directly into the QR code.';
    $('dynamicFields').append(note);
    setStatus('Enter the information, then generate your QR code.');
  }
  type.addEventListener('change', showFields);
  const val = id => { const el=$('f_'+id); return el ? (el.type==='checkbox' ? el.checked : el.value.trim()) : ''; };
  const required = (id,label) => { const v=val(id); if(!v) throw new Error('Please enter '+label+'.'); return v; };
  const enc = s => String(s ?? '').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/:/g,'\\:');
  const cleanPhone = s => s.replace(/[^+\d]/g,'');
  const validUrl = raw => {
    let v=raw.trim(); if(!/^[a-z][a-z0-9+.-]*:/i.test(v)) v='https://'+v;
    let u; try {u=new URL(v);} catch {throw new Error('Please enter a valid URL.');}
    if(!['http:','https:'].includes(u.protocol)) throw new Error('Only http and https links are supported.');
    return u.href;
  };
  function getContent() {
    switch(type.value) {
      case 'url': case 'facebook': case 'instagram': case 'youtube': case 'tiktok': case 'linkedin': case 'telegram': case 'x': case 'website': return validUrl(required('url','a website address'));
      case 'text': return required('text','some text');
      case 'phone': {const p=required('phone','a phone number'); if(!/^\+?[\d\s().-]{5,25}$/.test(p)) throw new Error('Please check the phone number.'); return 'tel:'+cleanPhone(p);}
      case 'wifi': {const s=required('ssid','the Wi-Fi name'), sec=val('security'), p=val('password'); if(sec!=='nopass'&&!p) throw new Error('Please enter the Wi-Fi password.'); return 'WIFI:T:'+sec+';S:'+enc(s)+';P:'+(sec==='nopass'?'':enc(p))+';H:'+(val('hidden')?'true':'false')+';;';}
      case 'email': {const to=required('to','an email address'); if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) throw new Error('Please enter a valid email address.'); return 'mailto:'+to+'?subject='+encodeURIComponent(val('subject'))+'&body='+encodeURIComponent(val('body'));}
      case 'sms': {const n=cleanPhone(required('number','a phone number')); return 'SMSTO:'+n+':'+val('body');}
      case 'whatsapp': {const n=cleanPhone(required('number','a WhatsApp number')).replace(/^\+/,''); if(!/^\d{7,15}$/.test(n)) throw new Error('Use country code and digits only, e.g. 8801XXXXXXXXX.'); return 'https://wa.me/'+n+(val('body')?'?text='+encodeURIComponent(val('body')):'');}
      case 'contact': {
        const first=val('first'), last=val('last'); if(!first&&!last) throw new Error('Please enter a first or last name.');
        const lines=['BEGIN:VCARD','VERSION:3.0','N:'+enc(last)+';'+enc(first)+';;;','FN:'+enc((first+' '+last).trim())];
        [['phone','TEL;TYPE=CELL:'],['email','EMAIL:'],['org','ORG:'],['title','TITLE:'],['url','URL:']].forEach(([k,p])=>{if(val(k)) lines.push(p+enc(val(k)));});
        const adr=[val('street'),val('city'),'','','',val('country')]; if(adr.some(Boolean)) lines.push('ADR:;;'+adr.map(enc).join(';'));
        lines.push('END:VCARD'); return lines.join('\\r\\n');
      }
      case 'location': {const lat=Number(required('lat','latitude')),lon=Number(required('lon','longitude')); if(!Number.isFinite(lat)||lat < -90||lat>90||!Number.isFinite(lon)||lon < -180||lon>180) throw new Error('Enter valid latitude (-90 to 90) and longitude (-180 to 180).'); return 'https://www.google.com/maps?q='+lat+','+lon+(val('label')?'('+encodeURIComponent(val('label'))+')':'');}
      case 'event': {
        const title=required('title','an event title'), start=required('start','a start date and time'), end=required('end','an end date and time');
        const a=new Date(start),b=new Date(end); if(!Number.isFinite(a.getTime())||!Number.isFinite(b.getTime())||b<=a) throw new Error('End date/time must be after the start date/time.');
        const stamp=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
        const ics=s=>String(s??'').replace(/\\\\/g,'\\\\\\\\').replace(/\\r?\\n/g,'\\\\n').replace(/,/g,'\\\\,').replace(/;/g,'\\\\;');\n        return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//QRNest//EN','BEGIN:VEVENT','DTSTART:'+stamp(a),'DTEND:'+stamp(b),'SUMMARY:'+ics(title),...(val('location')?['LOCATION:'+ics(val('location'))]:[]),...(val('details')?['DESCRIPTION:'+ics(val('details'))]:[]),'END:VEVENT','END:VCALENDAR'].join('\\r\\n');
      }
      case 'bitcoin': {const addr=required('address','a Bitcoin address'); if(!/^(bc1|[13])[a-zA-HJ-NP-Z0-9]{20,}$/.test(addr)) throw new Error('Please check the Bitcoin address format.'); const amount=val('amount'); if(amount&&(!Number.isFinite(Number(amount))||Number(amount)<=0)) throw new Error('Enter a valid positive BTC amount.'); return 'bitcoin:'+addr+(amount?'?amount='+encodeURIComponent(amount):'')+(val('message')?(amount?'&':'?')+'message='+encodeURIComponent(val('message')):'');}
      case 'paypal': return validUrl(required('url','a PayPal payment link'));
      case 'upi': {const id=required('upi','a UPI ID'), name=required('name','the payee name'), amount=val('amount'); if(!/^[\w.-]{2,}@[\w.-]{2,}$/.test(id)) throw new Error('Enter a valid UPI ID, e.g. name@bank.'); if(amount&&(!Number.isFinite(Number(amount))||Number(amount)<=0)) throw new Error('Enter a valid positive amount.'); return 'upi://pay?pa='+encodeURIComponent(id)+'&pn='+encodeURIComponent(name)+(amount?'&am='+encodeURIComponent(amount):'')+'&cu=INR'+(val('message')?'&tn='+encodeURIComponent(val('message')):'');}
      case 'review': {const pid=required('placeid','a Google Place ID'); return 'https://search.google.com/local/writereview?placeid='+encodeURIComponent(pid);}
      case 'app': {const a=val('android'),i=val('ios'); if(!a&&!i) throw new Error('Enter at least one app store URL.'); return a?validUrl(a):validUrl(i);}
      default: throw new Error('Unsupported QR type.');
    }
  }
  function setStatus(message,error=false){status.textContent=message;status.classList.toggle('error',error);}
  async function generate() {
    if(!window.QRCode||typeof QRCode.toCanvas!=='function'){setStatus('QR library could not load. Check your internet connection and reload.',true);return;}
    let content; try{content=getContent();}catch(e){setStatus(e.message,true);return;}
    const thisRun=++generation, dimension=Number(size.value), button=$('generateBtn');
    button.disabled=true;button.textContent='Generating…';
    try {
      await QRCode.toCanvas(canvas,content,{width:dimension,margin:Number($('qrMargin').value),errorCorrectionLevel:$('errorLevel').value,color:{dark:$('darkColor').value,light:$('lightColor').value}});
      if(thisRun!==generation)return;
      currentContent=content;canvas.hidden=false;placeholder.hidden=true;hasCode=true;
      download.disabled=false;$('svgBtn').disabled=false;$('copyBtn').disabled=false;
      setStatus('Your QR code is ready. Download PNG or SVG, or copy the encoded text.');
    } catch(e){setStatus('Could not create this QR code. Try shorter content or a smaller image size.',true);console.error(e);}
    finally{if(thisRun===generation){button.disabled=false;button.innerHTML='Generate QR code <span aria-hidden="true">→</span>';}}
  }
  $('generateBtn').addEventListener('click',generate);
  download.addEventListener('click',()=>{if(!hasCode)return;const a=document.createElement('a');a.download='qrnest-code.png';a.href=canvas.toDataURL('image/png');a.click();});
  $('svgBtn').addEventListener('click',async()=>{if(!hasCode)return;try{const lib=await loadQrLibrary();let svg=await lib.toString(currentContent,{type:'svg',width:Number(size.value),margin:Number($('qrMargin').value),errorCorrectionLevel:$('errorLevel').value,color:{dark:$('darkColor').value,light:$('lightColor').value}});if(logoData){const side=Number(size.value)*Number($('logoSize').value)/100,x=(Number(size.value)-side)/2,y=(Number(size.value)-side)/2,pad=side*.12;svg=svg.replace('</svg>',`<rect x="${x-pad}" y="${y-pad}" width="${side+pad*2}" height="${side+pad*2}" rx="${side*.12}" fill="${$('lightColor').value}"/><image x="${x}" y="${y}" width="${side}" height="${side}" href="${logoData}"/></svg>`);}const blob=new Blob([svg],{type:'image/svg+xml'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='qrnest-code.svg';a.click();URL.revokeObjectURL(a.href);}catch(e){setStatus('Could not export SVG. Please try PNG.',true);}});
  $('copyBtn').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(currentContent);setStatus('Encoded content copied to clipboard.');}catch(e){setStatus('Clipboard access is unavailable in this browser.',true);}});
  $('logoFile').addEventListener('change',e=>{const file=e.target.files[0];if(!file){logoData=null;logoImage=null;return;}if(!/^image\\/(png|jpeg|webp)$/.test(file.type)){setStatus('Please choose a PNG, JPG or WebP image.',true);e.target.value='';return;}const reader=new FileReader();reader.onload=()=>{logoData=reader.result;logoImage=new Image();logoImage.onload=()=>{if(hasCode)generate();};logoImage.src=logoData;};reader.readAsDataURL(file);});\n  $('logoSize').addEventListener('input',()=>{$('logoSizeValue').textContent=$('logoSize').value+'%';if(hasCode)generate();});\n  size.addEventListener('input',()=>{$('sizeValue').textContent=size.value+' × '+size.value;});
  $('qrMargin').addEventListener('input',()=>{$('marginValue').textContent=$('qrMargin').value;});
  [['darkColor','darkValue'],['lightColor','lightValue']].forEach(([i,o])=>$(i).addEventListener('input',()=>$(o).textContent=$(i).value.toUpperCase()));
  ['darkColor','lightColor','qrMargin','errorLevel'].forEach(id=>$(id).addEventListener('change',()=>{if(hasCode)generate();}));
  size.addEventListener('change',()=>{if(hasCode)generate();});
  showFields();
})();