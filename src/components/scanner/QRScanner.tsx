'use client'

import { useEffect, useRef, useState } from 'react'
import { Html5QrcodeScanner, Html5QrcodeScanType } from 'html5-qrcode'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Camera, CameraOff, RefreshCw } from 'lucide-react'

interface QRScannerProps {
  onScan: (result: string) => void
  onError?: (error: string) => void
}

export function QRScanner({ onScan, onError }: QRScannerProps) {
  const [isScanning, setIsScanning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const scannerRef = useRef<Html5QrcodeScanner | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const startScanner = () => {
    if (!containerRef.current || scannerRef.current) return

    setError(null)
    setIsScanning(true)

    scannerRef.current = new Html5QrcodeScanner(
      'qr-reader',
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        supportedScanTypes: [Html5QrcodeScanType.SCAN_TYPE_CAMERA],
        rememberLastUsedCamera: true,
      },
      false
    )

    scannerRef.current.render(
      (decodedText) => {
        onScan(decodedText)
        stopScanner()
      },
      (errorMessage) => {
        // Ignore common errors during scanning
        if (!errorMessage.includes('No MultiFormat Readers')) {
          console.log('Scan error:', errorMessage)
        }
      }
    )
  }

  const stopScanner = () => {
    if (scannerRef.current) {
      scannerRef.current.clear().catch(console.error)
      scannerRef.current = null
    }
    setIsScanning(false)
  }

  useEffect(() => {
    return () => {
      stopScanner()
    }
  }, [])

  return (
    <Card>
      <CardContent className="p-6">
        <div className="text-center">
          {!isScanning ? (
            <div className="py-12">
              <div className="w-20 h-20 bg-sky-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Camera className="w-10 h-10 text-sky-400" />
              </div>
              <h3 className="text-lg font-medium text-white mb-2">Ready to Scan</h3>
              <p className="text-gray-400 mb-6">
                Click the button below to start scanning visitor parking passes
              </p>
              <Button onClick={startScanner} size="lg">
                <Camera className="w-5 h-5 mr-2" />
                Start Scanner
              </Button>
            </div>
          ) : (
            <div>
              <div 
                id="qr-reader" 
                ref={containerRef}
                className="rounded-lg overflow-hidden mb-4"
              />
              <div className="flex gap-3 justify-center">
                <Button variant="outline" onClick={stopScanner}>
                  <CameraOff className="w-4 h-4 mr-2" />
                  Stop Scanner
                </Button>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
              {error}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
