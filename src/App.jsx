import { Front, Products } from './Front.jsx'
import './directions.css'
import { AnimatePresence } from "motion/react"
import { useEffect, useMemo, useRef, useState } from "react"

import { imageWorks, musicWorks, videoWorks } from "./works.js"
import { projectWorks } from "./projects.js"
import { ArchivePage, ContactDetails, MediaModal, MoreWorks, ProjectModal } from "./PortfolioContent.jsx"
import { assetUrl } from "./assetUrl.js"
import { usePortfolioHistory } from './usePortfolioHistory.js'

const categories = [
  { id: "project", title: "项目", titleEn: "Projects", label: "SELECTED CASES", labelZh: "精选案例", preview: "/folio-1.webp", total: projectWorks.length },
  { id: "video", title: "影像", titleEn: "Film & Motion", label: "FILM · DOCUMENTARY · SOCIAL", labelZh: "短片 · 纪录 · 社交内容", preview: "/films/loop.webp", total: videoWorks.length },
  { id: "photography", title: "摄影", titleEn: "Photography", label: "LIGHT · PLACES · MOMENTS", labelZh: "光影 · 地点 · 瞬间", preview: "/cinema/photo-the-boat.webp", total: imageWorks.filter(w => w.kind === "photography").length },
  { id: "visual", title: "视觉设计", titleEn: "Visual Design", label: "DESIGN · IDENTITY · VISUALS", labelZh: "平面 · 品牌 · 视觉实验", preview: "/folio-4.webp", total: imageWorks.filter(w => w.kind === "visual").length },
  { id: "music", title: "音乐", titleEn: "Music", label: "ORIGINAL MUSIC · SOUND", labelZh: "原创音乐 · 声音设计", preview: "/folio-5.webp", total: musicWorks.length },
]

const skillCards = [
  { number: "01", zh: "内容策划", en: "Content Strategy", zhText: "从选题洞察、受众分析到脚本创作，建立完整的内容策略。", enText: "From audience insight and editorial thinking to clear, compelling scripts." },
  { number: "02", zh: "视频制作", en: "Film Production", zhText: "导演、摄影、剪辑与调色，独立完成从创意到成片的制作流程。", enText: "Directing, cinematography, editing and colour, from first idea to final cut." },
  { number: "03", zh: "社媒运营", en: "Social Media", zhText: "平台内容运营、传播增长、数据复盘与持续优化。", enText: "Platform-native content, audience growth and data-led iteration." },
  { number: "04", zh: "视觉设计", en: "Visual Design", zhText: "从单张海报到整套品牌视觉系统，建立清晰一致的表达。", enText: "Distinctive visual systems, from a single poster to a full campaign." },
  { number: "05", zh: "语言与跨文化沟通", en: "Language & Cross-cultural Communication", zhText: "英语可作为工作语言，能够参与日常协作、项目讨论与英文内容创作，清晰传达想法。", enText: "Comfortable working in English, from everyday collaboration and project discussions to English-language content creation." },
]

const tx = (language, zh, en) => language === "en" ? en : zh

function App() {
  const entry = new URLSearchParams(window.location.search)
  const linkedWork = videoWorks.find(work => work.id === entry.get("work"))
  const { view, navigate, closeDialog } = usePortfolioHistory({ language: 'zh', archive: linkedWork ? 'video' : categories.some(c => c.id === entry.get('archive')) ? entry.get('archive') : null, activeVideo: linkedWork || null, activeProject: null, activeImage: null, projectFilter: 'all', yearFilter: 'all' })
  const { language, archive, activeVideo, activeProject, activeImage, projectFilter, yearFilter } = view
  const setLanguage = value => navigate({ language: value })
  const setArchive = value => navigate({ archive: value })
  const setActiveProject = value => value ? navigate({ activeProject: value }) : closeDialog()
  const setActiveImage = value => value ? navigate({ activeImage: value }) : closeDialog()
  const setActiveVideo = value => value ? navigate({ activeVideo: value }) : closeDialog()
  const setProjectFilter = value => navigate({ projectFilter: value })
  const setYearFilter = value => navigate({ yearFilter: value })

  const [activeTrack, setActiveTrack] = useState(null)
  const [playingTrack, setPlayingTrack] = useState(null)
  const audioRef = useRef(null)
  const homePosition = useRef(0)
  const isEnglish = language === "en"
  const dialogOpen = Boolean(activeVideo || activeImage || activeProject)
  useEffect(() => {
    if (!dialogOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => { document.body.style.overflow = previousOverflow }
  }, [dialogOpen])

  useEffect(() => {
    document.documentElement.lang = isEnglish ? "en" : "zh-CN"
    document.title = isEnglish ? "Mikey Wu — Creative Strategist & Director" : "吴骉震 Mikey Wu — 个人作品集"
  }, [isEnglish])

  useEffect(() => {
    const onKey = (event) => { if (event.key === "Escape") { if (dialogOpen) closeDialog() } }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [dialogOpen, closeDialog])

  useEffect(() => {
    if (!activeTrack?.src || !audioRef.current) return
    audioRef.current.src = assetUrl(activeTrack.src)
    audioRef.current.play().then(() => setPlayingTrack(activeTrack.id)).catch(() => setPlayingTrack(null))
  }, [activeTrack])

  const visibleImages = useMemo(() => imageWorks.filter((work) =>
    (work.kind === archive) && (projectFilter === "all" || work.project === projectFilter) &&
    (yearFilter === "all" || work.year === yearFilter)), [archive, projectFilter, yearFilter])
  const projects = [...new Set(imageWorks.filter(work => work.kind === archive).map((work) => work.project).filter(Boolean))]
  const years = [...new Set(imageWorks.filter(work => work.kind === archive).map((work) => work.year).filter(Boolean))].sort((a, b) => b.localeCompare(a))

  const openVideo = (work) => { audioRef.current?.pause(); navigate({ activeProject: null, activeVideo: work }) }
  const openArchive = (id) => { homePosition.current = window.scrollY; navigate({ archive: id, projectFilter: "all", yearFilter: "all" }) }
  const closeArchive = () => { if (archive) setArchive(null); else window.scrollTo({ top: 0, behavior: "smooth" }) }

  return (
    <div className={`site-shell design-a ${archive ? "inside" : "outside"} ${isEnglish ? "lang-en" : "lang-zh"}`}>
      <header className="site-nav">
        <button className="wordmark" onClick={closeArchive} aria-label={tx(language, "返回首页", "Back to home")}>MIKEY<span>.</span></button>
        <nav className="nav-menu" aria-label={tx(language, "主导航", "Main navigation")}>
          {archive ? <button onClick={closeArchive}>{tx(language, "返回首页", "Home")}</button> : <><a href="#about">{tx(language, "关于", "About")}</a><a href="#projects">{tx(language, "项目", "Works")}</a><a href="#products">{tx(language,"产品","Products")}</a><a href="#skills">{tx(language, "能力", "Expertise")}</a></>}
        </nav>
        <div className="nav-right"><div className="language-toggle" aria-label="Language"><button className={!isEnglish ? "active" : ""} onClick={() => setLanguage("zh")} aria-pressed={!isEnglish}>中</button><span>/</span><button className={isEnglish ? "active" : ""} onClick={() => setLanguage("en")} aria-pressed={isEnglish}>EN</button></div><a className="nav-contact" href="#contact" onClick={(event) => {if (archive) {event.preventDefault(); setArchive(null); requestAnimationFrame(() => document.getElementById("contact")?.scrollIntoView({behavior:"smooth"}))}}}>{tx(language, "联系我", "Contact")} <span>↗</span></a></div>
      </header>

      {archive && <ArchivePage archive={archive} language={language} onBack={closeArchive} openProject={setActiveProject} activeVideo={openVideo} activeImage={setActiveImage} activeTrack={setActiveTrack} currentTrack={activeTrack} playingTrack={playingTrack} audioRef={audioRef} projectFilter={projectFilter} setProjectFilter={setProjectFilter} yearFilter={yearFilter} setYearFilter={setYearFilter} visibleImages={visibleImages} projects={projects} years={years} />}<div hidden={!!archive} className="home-page">
        <main id="top">
          <Front en={isEnglish} show={setActiveImage} />

          <section id="about" className="about-section section-frame">
            <SectionLabel number="01" title={tx(language, "关于我", "ABOUT ME")} />
            <div className="bio"><div className="about-lead"><p className="eyebrow">{tx(language, "吴骉震　/　Mikey Wu", "Wu Biaozhen　/　Mikey Wu")}</p><h2 className="about-personal-title">{tx(language, "有些话适合拍成电影，\n有些适合写进歌里。", "Some things belong in films.\nOthers belong in songs.")}</h2><p className="about-location">{tx(language, "媒体研究 · 创意制作", "MEDIA RESEARCH · CREATIVE PRODUCTION")}</p></div><div className="about-details"><p>{tx(language, "媒体研究硕士，专注于叙事影像、社媒内容与品牌视觉。从创意策划到最终交付，用故事驱动每一个项目。", "A media researcher and creative producer focused on narrative film, social content and visual identity. I shape ideas into stories, from first concept to final delivery.")}</p><p>{tx(language, "毕业于马来亚大学媒体研究硕士项目与清迈大学社会科学学士（一级荣誉）。曾在 Infinite Minds Academy、Momentus 毕业展宣传组及 Amor Mundi Lab 担任内容、影像与视觉相关工作。", "I hold an MA in Media Studies from Universiti Malaya and a First-Class Honours BA in Social Sciences from Chiang Mai University. My work spans Infinite Minds Academy, Momentus Graduate Showcase and Amor Mundi Lab.")}</p></div></div>
            <div className="metrics">{[{ n: "100", nEn: "1", s: "万+", sEn: "M+", zh: "单条视频最高播放", en: "Peak views on one video" }, { n: "62.6", s: "%", zh: "广告触达增长", en: "Increase in ad reach" }, { n: "40", s: "%↑", zh: "展览账号曝光增长", en: "Showcase account reach growth" }, { n: "15", s: "K+", zh: "主题短片累计播放", en: "Views on research film" }].map(item => <div key={item.zh}><b>{isEnglish ? (item.nEn || item.n) : item.n}<span>{isEnglish ? (item.sEn || item.s) : item.s}</span></b><small>{tx(language, item.zh, item.en)}</small></div>)}</div>
          </section>

          <section id="projects" className="shelf"><div className="section-frame">
            <SectionLabel number="02" title={tx(language, "作品档案", "WORK ARCHIVE")} />
            <div className="work-category-list">{categories.map((item, index) =>
              <button className="work-category" key={item.id} onClick={() => openArchive(item.id)}>
                <span className="work-category-index">0{index + 1}</span>
                <span className="work-category-name">{tx(language,item.title,item.titleEn)}
                  <small>{tx(language,item.labelZh,item.label)}</small>
                </span>
                <img className="work-category-preview" loading="lazy" decoding="async" src={assetUrl(item.preview)} alt="" />
                <span className="work-category-count">{String(item.total).padStart(2,'0')} ↗</span>
              </button>
            )}</div>
            <Products en={isEnglish} />
            <MoreWorks language={language} />
          </div></section>

          <section id="skills" className="practice"><div className="section-frame">
            <SectionLabel number="03" title={tx(language,"能力","EXPERTISE")} />
            <dl>{skillCards.map(item =>
              <div key={item.number}>
                <dt><span>{item.number}</span>{tx(language,item.zh,item.en)}</dt>
                <dd>{tx(language,item.zhText,item.enText)}</dd>
              </div>
            )}</dl>
          </div></section>
        </main>

        <footer id="contact" className="contact-section"><div className="section-frame contact-frame"><SectionLabel number="04" title={tx(language, "保持联系", "GET IN TOUCH")} /><div className="contact-main"><p className="eyebrow">{tx(language, "有故事想讲吗？", "HAVE A STORY TO TELL?")}</p><h2>{tx(language, "你有个想法？\n我想听听。", "Got an idea?\nI'd love to hear it.")}</h2><p>{tx(language, "项目合作、工作机会，或只是想聊聊创意，都欢迎联系我。", "For collaborations, opportunities, or just a conversation about ideas.")}</p><a className="contact-button" href="mailto:827206993@qq.com">{tx(language, "发邮件聊聊", "LET’S TALK")} <b>↗</b></a><ContactDetails language={language} /></div><div className="contact-footer"><button className="wordmark" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>MIKEY<span>.</span></button><span>© 2026 Mikey Wu</span><span>{tx(language, "个人作品集", "INDEPENDENT CREATIVE PRACTICE")}</span></div></div></footer>
      </div>

      <AnimatePresence>{activeProject && <ProjectModal key={`project-${activeProject.id}`} item={activeProject} language={language} onClose={() => setActiveProject(null)} onVideo={openVideo} />}{activeVideo && <MediaModal key={`video-${activeVideo.id}`} type="video" item={activeVideo} onClose={() => setActiveVideo(null)} language={language} />}{activeImage && <MediaModal key="image-viewer" type="image" images={visibleImages} onNavigate={setActiveImage} item={activeImage} onClose={() => setActiveImage(null)} language={language} />}</AnimatePresence>
      <div className="audio-dock" hidden={!activeTrack}>
        <span>{activeTrack?.title}</span>
        <audio controls preload="metadata" ref={audioRef} onPlay={() => setPlayingTrack(activeTrack?.id ?? null)} onEnded={() => setPlayingTrack(null)} onPause={() => setPlayingTrack(null)} />
        <button aria-label={tx(language, '关闭播放器', 'Close player')} onClick={() => { audioRef.current?.pause(); setActiveTrack(null) }}>×</button>
      </div>
    </div>
  )
}

function SectionLabel({ number, title }) { return <div className="section-label"><span>{number}</span><i /><b>{title}</b></div> }

export default App
