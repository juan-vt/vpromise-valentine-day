import { useState, useRef, useEffect } from 'react'
import { PopoverPicker } from './PopoverPicker'
import html2canvas from 'html2canvas-pro'

const BACKGROUND_IMAGES = [
    { id: 'bow', name: 'Bow', path: '/backgrounds/bow.png' },
    { id: 'hearts', name: 'Hearts', path: '/backgrounds/hearts.png' },
    { id: 'stripes', name: 'Stripes', path: '/backgrounds/stripes.png' },
    { id: 'checks', name: 'Checks', path: '/backgrounds/checks.png' },
]

const TALENTS = [
    {
        id: 'kana', name: 'Kana Imeru', avatar: '/talents/kana/avatar.png', images: [
            { id: 'kana-1', path: '/talents/kana/1.png' },
            { id: 'kana-2', path: '/talents/kana/2.png' },
            { id: 'kana-3', path: '/talents/kana/3.png' },
        ]
    },
    {
        id: 'koto', name: 'Kotone Asahi', avatar: '/talents/koto/avatar.png', images: [
            { id: 'koto-1', path: '/talents/koto/1.png' },
            { id: 'koto-2', path: '/talents/koto/2.png' },
            { id: 'koto-3', path: '/talents/koto/3.png' },
            { id: 'koto-4', path: '/talents/koto/4.png' },
            { id: 'koto-5', path: '/talents/koto/5.png' },
            { id: 'koto-6', path: '/talents/koto/6.png' },
            { id: 'koto-7', path: '/talents/koto/7.png' },
        ]
    },
    {
        id: 'leto', name: 'Leto Moetama', avatar: '/talents/leto/avatar.png', images: [
            { id: 'leto-1', path: '/talents/leto/1.png' },
            { id: 'leto-2', path: '/talents/leto/2.png' },
            { id: 'leto-3', path: '/talents/leto/3.png' },
            { id: 'leto-4', path: '/talents/leto/4.png' },
            { id: 'leto-5', path: '/talents/leto/5.png' },
            { id: 'leto-6', path: '/talents/leto/6.png' },
        ]
    },
    {
        id: 'shouko', name: 'Shouko Kirigami', avatar: '/talents/shouko/avatar.png', images: [
            { id: 'shouko-1', path: '/talents/shouko/1.png' },
            { id: 'shouko-2', path: '/talents/shouko/2.png' },
            { id: 'shouko-3', path: '/talents/shouko/3.png' },
            { id: 'shouko-4', path: '/talents/shouko/4.png' },
            { id: 'shouko-5', path: '/talents/shouko/5.png' },
        ]
    },
]



function ValentineCard() {
    const [isLoading, setIsLoading] = useState(true)
    const [loadingProgress, setLoadingProgress] = useState(0)
    const [backgroundImage, setBackgroundImage] = useState('none')
    const [selectedBackgroundId, setSelectedBackgroundId] = useState('')
    const [selectedTalent, setSelectedTalent] = useState(null)
    const [currentImageIndex, setCurrentImageIndex] = useState(0)
    const [backgroundColor, setBackgroundColor] = useState('#ff6b9d')
    const [accentColor, setAccentColor] = useState('#ffffff')
    const [from, setFrom] = useState('')
    const [message, setMessage] = useState('')
    const [isDownloading, setIsDownloading] = useState(false)
    const carouselRef = useRef(null)
    const cardRef = useRef(null)

    useEffect(() => {
        const preloadImages = async () => {
            const allImages = []

            TALENTS.forEach(talent => {
                allImages.push(talent.avatar)
                talent.images.forEach(img => {
                    allImages.push(img.path)
                })
            })

            BACKGROUND_IMAGES.forEach(bg => {
                allImages.push(bg.path)
            })

            let loadedCount = 0
            const totalImages = allImages.length

            const loadPromises = allImages.map((src) => {
                return new Promise((resolve) => {
                    const img = new Image()
                    img.onload = () => {
                        loadedCount++
                        setLoadingProgress(Math.round((loadedCount / totalImages) * 100))
                        resolve()
                    }
                    img.onerror = () => {
                        loadedCount++
                        setLoadingProgress(Math.round((loadedCount / totalImages) * 100))
                        resolve()
                    }
                    img.src = src
                })
            })

            await Promise.all(loadPromises)
            setIsLoading(false)
        }

        preloadImages()
    }, [])

    const handleSelectBackground = (bgId) => {
        if (bgId === selectedBackgroundId) {
            setSelectedBackgroundId('')
            setBackgroundImage('')
        } else {
            const bg = BACKGROUND_IMAGES.find(b => b.id === bgId)
            if (bg) {
                setSelectedBackgroundId(bgId)
                setBackgroundImage(bg.path)
            }
        }
    }

    const handleSelectTalent = (talentId) => {
        const talent = TALENTS.find(t => t.id === talentId)
        setSelectedTalent(talent || null)
        setCurrentImageIndex(0)
    }

    const handlePrevious = () => {
        if (selectedTalent && currentImageIndex > 0) {
            setCurrentImageIndex(currentImageIndex - 1)
        }
    }

    const handleNext = () => {
        if (selectedTalent && currentImageIndex < selectedTalent.images.length - 1) {
            setCurrentImageIndex(currentImageIndex + 1)
        }
    }

    const tintImage = (imageSrc, color) => {
        return new Promise((resolve) => {
            const img = new Image()
            img.crossOrigin = 'anonymous'
            img.onload = () => {
                const canvas = document.createElement('canvas')
                canvas.width = img.width
                canvas.height = img.height
                const ctx = canvas.getContext('2d')

                // Draw the original image
                ctx.drawImage(img, 0, 0)

                // Apply tint: use source-in to color only opaque pixels
                ctx.globalCompositeOperation = 'source-in'
                ctx.fillStyle = color
                ctx.fillRect(0, 0, canvas.width, canvas.height)

                resolve(canvas.toDataURL('image/png'))
            }
            img.onerror = () => resolve(null)
            img.src = imageSrc
        })
    }

    const handleDownload = async () => {
        if (!cardRef.current) return

        setIsDownloading(true)
        try {
            await new Promise(resolve => setTimeout(resolve, 200))

            // Pre-render the tinted background image as a data URL
            let tintedBgDataUrl = null
            if (backgroundImage && backgroundImage !== 'none') {
                tintedBgDataUrl = await tintImage(backgroundImage, accentColor)
            }

            const canvas = await html2canvas(cardRef.current, {
                backgroundColor: backgroundColor,
                scale: 2,
                useCORS: true,
                logging: false,
                onclone: (clonedDoc, element) => {
                    // Ensure the card background color is applied
                    element.style.setProperty('background-color', backgroundColor, 'important')

                    // Hide buttons in the cloned document
                    const buttons = element.querySelectorAll('button')
                    buttons.forEach(btn => {
                        btn.style.display = 'none'
                    })

                    // Replace mask-image approach with pre-rendered tinted background
                    if (tintedBgDataUrl) {
                        const maskDivs = element.querySelectorAll('[style*="mask-image"], [style*="-webkit-mask-image"]')
                        maskDivs.forEach(div => {
                            // Remove mask properties and use the pre-tinted image as background
                            div.style.removeProperty('mask-image')
                            div.style.removeProperty('-webkit-mask-image')
                            div.style.removeProperty('mask-size')
                            div.style.removeProperty('-webkit-mask-size')
                            div.style.removeProperty('mask-position')
                            div.style.removeProperty('-webkit-mask-position')
                            div.style.removeProperty('mask-repeat')
                            div.style.removeProperty('-webkit-mask-repeat')
                            div.style.setProperty('background-color', 'transparent', 'important')
                            div.style.setProperty('background-image', `url(${tintedBgDataUrl})`, 'important')
                            div.style.setProperty('background-size', 'contain', 'important')
                            div.style.setProperty('background-position', 'center', 'important')
                            div.style.setProperty('background-repeat', 'no-repeat', 'important')
                        })
                    }
                }
            })

            const link = document.createElement('a')
            link.download = `valentines-card-${Date.now()}.png`
            link.href = canvas.toDataURL('image/png')
            link.click()
        } catch (error) {
            console.error('Error downloading card:', error)
            alert('Error al descargar la tarjeta. Por favor, inténtalo de nuevo.')
        } finally {
            setIsDownloading(false)
        }
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center">
                <div className="text-center">
                    <div className="text-6xl mb-4 animate-pulse">❤️</div>
                    <h2 className="text-2xl font-bold text-white mb-4">Loading Valentine's Card...</h2>
                    <div className="w-64 h-4 bg-white bg-opacity-30 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-pink-500 transition-all duration-300 rounded-full"
                            style={{ width: `${loadingProgress}%` }}
                        />
                    </div>
                    <p className="text-white mt-2">{loadingProgress}%</p>
                </div>
            </div>
        )
    }

    return (
        <div className="flex gap-8 items-start flex-col shadow-2xl rounded-xl p-8">
            <div>
                <div className="flex gap-2">
                    {TALENTS.map((talent) => (
                        <div key={talent.id}>
                            <button
                                key={talent.id}
                                className={`relative w-20 h-20 border-2 rounded-full overflow-hidden cursor-pointer transition-all ${selectedTalent === talent.id
                                    ? 'border-pink-500 ring-2 ring-pink-500 '
                                    : 'border-gray-300 hover:border-pink-500'
                                    }`}
                                onClick={() => handleSelectTalent(talent.id)}
                            >
                                <img
                                    src={talent.avatar}
                                    alt={`${talent.name} ${talent.images[0].id}`}
                                    className="w-full h-full object-cover"
                                />
                                {selectedTalent?.id === talent.id && (
                                    <div className="absolute inset-0 bg-pink-500/50 bg-opacity-20 flex items-center justify-center">
                                        <span className="text-white text-lg">✓</span>
                                    </div>
                                )}
                            </button>
                        </div>
                    ))}
                </div>
            </div>
            <div ref={cardRef} className="w-3xl aspect-4/2 relative rounded-xl" style={{ backgroundColor: backgroundColor }}>
                <button
                    onClick={handleDownload}
                    disabled={isDownloading}
                    className="absolute z-10 -top-5 -right-10 w-fit px-6 py-3 bg-pink-500 hover:bg-pink-600 text-white font-semibold rounded-lg shadow-lg transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isDownloading ? 'Descargando...' : 'Descargar'}
                </button>
                {backgroundImage && backgroundImage !== 'none' && (
                    <>
                        <div className="relative w-full h-full">
                            <div
                                className="w-full h-full"
                                style={{
                                    backgroundColor: accentColor,
                                    maskImage: `url(${backgroundImage})`,
                                    WebkitMaskImage: `url(${backgroundImage})`,
                                    maskSize: 'contain',
                                    WebkitMaskSize: 'contain',
                                    maskPosition: 'center',
                                    WebkitMaskPosition: 'center',
                                    maskRepeat: 'no-repeat',
                                    WebkitMaskRepeat: 'no-repeat',
                                    padding: selectedBackgroundId === 'hearts' ? '5rem' : '0',
                                }}
                            />
                        </div>
                    </>
                )}
                <div className="absolute inset-0 z-10 flex justify-center items-center px-8 pointer-events-auto gap-5">
                    {selectedTalent ? (
                        <div className="relative w-full max-w-1/2 flex items-center">
                            {!isDownloading && (
                                <button
                                    onClick={handlePrevious}
                                    disabled={currentImageIndex === 0}
                                    className={`absolute left-0 z-20 w-12 h-12 rounded-full bg-white bg-opacity-90 backdrop-blur-sm border-2 border-pink-300 flex items-center justify-center transition-all hover:bg-opacity-100 hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg ${currentImageIndex === 0 ? 'opacity-50' : ''
                                        }`}
                                    style={{ pointerEvents: 'auto' }}
                                >
                                    <span className="text-2xl text-pink-500">←</span>
                                </button>
                            )}

                            <div
                                ref={carouselRef}
                                className="w-full max-w-full overflow-hidden flex-1 flex items-center justify-center"
                            >
                                <div className="flex items-center h-full" style={{ transform: `translateX(-${currentImageIndex * 100}%)`, transition: 'transform 0.3s ease-in-out' }}>
                                    {selectedTalent.images.map((img, index) => (
                                        <div
                                            key={img.id}
                                            className="w-full shrink-0 flex items-center justify-center px-32 relative"
                                        >
                                            <img
                                                src={img.path}
                                                alt={`${selectedTalent.name} ${index + 1}`}
                                                className="h-full max-h-96 object-contain"
                                            />
                                            <img
                                                src={img.path}
                                                alt=""
                                                className="h-full max-h-96 object-contain absolute -z-10 scale-105"
                                                style={{ filter: 'brightness(0) invert(1)' }}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {!isDownloading && (
                                <button
                                    onClick={handleNext}
                                    disabled={currentImageIndex === selectedTalent.images.length - 1}
                                    className={`absolute right-0 z-20 w-12 h-12 rounded-full bg-white bg-opacity-90 backdrop-blur-sm border-2 border-pink-300 flex items-center justify-center transition-all hover:bg-opacity-100 hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg ${currentImageIndex === selectedTalent.images.length - 1 ? 'opacity-50' : ''
                                        }`}
                                    style={{ pointerEvents: 'auto' }}
                                >
                                    <span className="text-2xl text-pink-500">→</span>
                                </button>
                            )}
                        </div>
                    ) : (
                        <img src="/logo.png" alt="Valentine's Day" className="w-full h-full object-cover p-8" />
                    )}
                    <div className="w-full max-w-md flex flex-col justify-between h-full py-8">
                        <div className="relative">
                            <textarea
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder="Escribe un mensaje para tu promentin..."
                                rows="4"
                                className="w-full mt-8 px-4 py-3 bg-white/70 bg-opacity-90 backdrop-blur-sm border-2 border-pink-200 rounded-lg text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-pink-400 transition-all shadow-lg resize-none overflow-hidden"
                                style={{
                                    display: '-webkit-box',
                                    WebkitLineClamp: 4,
                                    WebkitBoxOrient: 'vertical',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis'
                                }}
                                onClick={(e) => e.stopPropagation()}
                            />
                        </div>
                        <div className="relative right-0 bottom-0 space-y-2">
                            <div className="relative w-full min-h-14 px-4 py-3 bg-white/70 bg-opacity-90 backdrop-blur-sm border-2 border-pink-200 rounded-lg text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-pink-400 transition-all shadow-lg">
                                <label className="absolute bg-white border-4 border-pink-200 shadow-lg px-2 py-1 rounded-2xl -top-2 -left-2 z-10 mb-2 font-semibold text-gray-600 text-sm" >Para</label>
                                <p className="ml-8 truncate">{selectedTalent?.name || ''}</p>
                            </div>

                            <div className="relative">
                                <label className="absolute bg-white border-4 border-pink-200 shadow-lg px-2 py-1 rounded-2xl -top-2 -left-2 z-10 mb-2 font-semibold text-gray-600 text-sm" >De</label>
                                <input
                                    type="text"
                                    value={from}
                                    onChange={(e) => setFrom(e.target.value)}
                                    className="w-full pl-8 px-4 py-3 bg-white/70 bg-opacity-90 backdrop-blur-sm border-2 border-pink-200 rounded-lg text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-pink-400 transition-all shadow-lg truncate"
                                    style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}
                                    onClick={(e) => e.stopPropagation()}
                                />
                            </div>

                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg w-full flex gap-8 flex-col">
                <div >
                    <label className="block mb-2 font-semibold text-gray-600 text-sm">Background Image</label>
                    <div className="grid grid-cols-4 gap-2 mb-2">
                        {BACKGROUND_IMAGES.map((bg) => (
                            <button
                                key={bg.id}
                                className={`relative w-40 h-20 border-2 rounded-lg overflow-hidden cursor-pointer transition-all ${selectedBackgroundId === bg.id
                                    ? 'border-pink-500 ring-2 ring-pink-500'
                                    : 'border-gray-300 hover:border-pink-500'
                                    }`}
                                onClick={() => handleSelectBackground(bg.id)}
                            >
                                <img
                                    src={bg.path}
                                    alt={bg.name}
                                    className="w-full h-full object-cover"
                                />
                                {selectedBackgroundId === bg.id && (
                                    <div className="absolute inset-0 bg-pink-500/50 bg-opacity-20 flex items-center justify-center">
                                        <span className="text-white text-2xl">✓</span>
                                    </div>
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="mb-6 flex gap-4">
                    <div>
                        <label className="block mb-2 font-semibold text-gray-600 text-sm">Fondo</label>
                        <div className="flex items-center gap-3">
                            <PopoverPicker
                                color={backgroundColor}
                                onChange={setBackgroundColor}
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block mb-2 font-semibold text-gray-600 text-sm">Detalles</label>
                        <div className="flex items-center gap-3">
                            <PopoverPicker
                                color={accentColor}
                                onChange={setAccentColor}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ValentineCard
