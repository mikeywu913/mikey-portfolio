import { useEffect, useState } from 'react'
import { dailyReel } from './dailyReel.js'
import { assetUrl } from './assetUrl.js'

export function Front({en, show}) {
  const [frame, setFrame] = useState(0)
  const [reel, setReel] = useState(() => dailyReel())
  useEffect(() => {
    let timer
    function refresh() {
      clearTimeout(timer)
      const now = new Date()
      const next = dailyReel(now)
      setReel(previous => previous[0] === next[0] ? previous : next)
      timer = setTimeout(refresh, new Date(now).setHours(24, 0, 0, 0) - now.getTime())
    }
    refresh()
    window.addEventListener('pageshow', refresh)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('pageshow', refresh)
    }
  }, [])
  const photo = reel[frame]
  const name = item => en ? item.titleEn : item.title
  const role = en ? 'Creative direction, film & photography' : '创意策划　导演　摄影　剪辑'
  return <section className="front">
      <picture><source media="(max-aspect-ratio: 1/1)" srcSet={assetUrl("/cinema/" + photo.id + "-portrait.webp")} /><img key={photo.id} className="still" src={assetUrl("/cinema/" + photo.id + ".webp")} alt={name(photo)} fetchPriority="high"/></picture>
      <div className="credit"><p>{en ? "Wu Biaozhen" : "吴骉震"}　 /　 {role}</p><h1>Mikey <i>Wu</i></h1>
        <a href="#projects">{en?'Explore work':'浏览作品'}　↓</a></div>
      <div className="reel">
        <button onClick={()=>show(photo)}>0{frame+1} / 03　　 {name(photo)} ↗</button>
        <button aria-label={en?'Previous':'上一张'} onClick={()=>setFrame((frame+2)%3)}>←</button>
        <button aria-label={en?'Next':'下一张'} onClick={()=>setFrame((frame+1)%3)}>→</button>
      </div>

  </section>
}

export function Products({en}) {
  return <section id="products">
    <h2>{en?'Digital products':'数字产品'} <small> / 02</small></h2>
    <div>
      <article><h3>HumStudio</h3>
        <p>{en?'Record or import a hummed tune, hear it with piano chords and export the melody as editable MIDI.':'录下或导入一段哼唱，识别调性和速度，试听钢琴伴奏，再把旋律导出为可编辑的 MIDI。'}</p></article>
      <article><h3>Gotta Do!</h3>
        <p>{en?'A desktop task board with collapsible cards, a recording library and offline transcription.':'一款桌面任务工具。用可折叠的卡片整理待办，随手录下想法，再离线转成文字。'}</p></article>
    </div>
  </section>
}


