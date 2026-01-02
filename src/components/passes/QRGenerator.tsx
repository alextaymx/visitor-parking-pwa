'use client'

import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import { Download, Share2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'

interface QRGeneratorProps {
  value: string
  size?: number
  className?: string
  showActions?: boolean
  passId?: string
}

export function QRGenerator({ value, size = 200, className, showActions = false, passId }: QRGeneratorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [dataUrl, setDataUrl] = useState<string>('')

  useEffect(() => {
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, value, {
        width: size,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#ffffff',
        },
      })

      // Also generate data URL for download
      QRCode.toDataURL(value, {
        width: size * 2,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#ffffff',
        },
      }).then(setDataUrl)
    }
  }, [value, size])

  const handleDownload = () => {
    if (!dataUrl) return
    
    const link = document.createElement('a')
    link.download = `parking-pass-${passId || 'qr'}.png`
    link.href = dataUrl
    link.click()
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Visitor Parking Pass',
          text: 'Here is your visitor parking pass',
          url: window.location.href,
        })
      } catch (err) {
        console.log('Share cancelled')
      }
    }
  }

  return (
    <div className={className}>
      <div className="bg-white p-4 rounded-xl inline-block">
        <canvas ref={canvasRef} />
      </div>
      
      {showActions && (
        <div className="flex gap-2 mt-4 justify-center">
          <Button variant="outline" size="sm" onClick={handleDownload}>
            <Download className="w-4 h-4 mr-2" />
            Download
          </Button>
          {typeof navigator !== 'undefined' && navigator.share && (
            <Button variant="outline" size="sm" onClick={handleShare}>
              <Share2 className="w-4 h-4 mr-2" />
              Share
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
