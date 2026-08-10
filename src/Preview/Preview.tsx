import { usePreview } from './usePreview'
import { CHARSETS, type CharsetKey } from '../ascii'

const EXPORT_FORMATS = ['ASCII .TXT', 'ASCII .PNG', 'SVG (ANIMATED)', 'SVG (STATIC)'] as const

export function Preview() {
  const {
    fileName,
    dims,
    density,
    contrast,
    charset,
    exportFormat,
    ascii,
    glyphCount,
    byteSize,
    thumbUrl,
    loading,
    fileInputRef,
    onFile,
    onExport,
    onFormatChange,
    onDensityChange,
    onContrastChange,
    onCharsetChange,
  } = usePreview()

  return (
    <div className="preview" id="converter" data-od-id="converter-preview">
      <div className="preview-bar">
        <div className="dots">
          <b></b>
          <b style={{ color: 'rgb(245, 158, 11)' }}></b>
          <b></b>
        </div>
        <span>
          {fileName} <span className="live">● {loading ? 'rendering…' : 'live render'}</span>
        </span>
        <span>{dims.w} × {dims.h}</span>
      </div>

      <div className="workspace">
        <div className="source-pane">
          <div className="pane-label">
            <span>01 / input raster</span>
            <span>{fileName.split('.').pop()?.toUpperCase() ?? 'PNG'}</span>
          </div>
          <div className="ph-img" style={thumbUrl ? { backgroundImage: `url(${thumbUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}>
            <span className="image-corner">source · {dims.w}×{dims.h}</span>
          </div>
        </div>

        <div className="output-pane">
          <div className="pane-label">
            <span>02 / character field</span>
            <span className="live">LIVE ASCII</span>
          </div>
          <pre className="ascii" aria-label="ASCII rendering preview">
            {ascii}
          </pre>
          <div className="output-footer">
            <div className="output-meta">
              <span>{glyphCount.toLocaleString()} glyphs</span>
              <span>· {charset.toLowerCase()} levels</span>
              <span>· {(byteSize / 1024).toFixed(1)} KB</span>
            </div>
            <select
              className="export"
              data-od-id="export-svg-button"
              aria-label="Choose export format"
              value={exportFormat}
              onChange={(e) => onFormatChange(e.target.value as (typeof EXPORT_FORMATS)[number])}
              onKeyDown={(e) => {
                if (e.key === 'Enter') onExport()
              }}
            >
              {EXPORT_FORMATS.map((format) => (
                <option key={format} value={format}>
                  {format}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="controls" data-od-id="preview-controls">
        <div className="control">
          <div className="upload">
            <span className="plus">+</span>
            <span style={{ display: 'block', minWidth: '0' }}>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                aria-label="Add image"
                style={{ width: '155px', maxWidth: '100%' }}
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) onFile(file)
                }}
              />
            </span>
          </div>
          <div className="hint">or paste / drop anywhere</div>
        </div>

        <div className="control">
          <label htmlFor="density">DENSITY</label>
          <div className="control-value">
            <span>
              <input
                id="density"
                type="range"
                min="1"
                max="100"
                value={density}
                onChange={(e) => onDensityChange(Number(e.target.value))}
                aria-label="Adjust density"
                aria-valuetext={`${density}`}
                style={{ width: '100%', accentColor: 'var(--accent)' }}
              />
            </span>
            <span>{density}</span>
          </div>
          <div className="track">
            <b style={{ width: `${density}%` }}></b>
          </div>
        </div>

        <div className="control">
          <label htmlFor="charset">CHARSET</label>
          <div className="control-value">
            <select
              id="charset"
              className="charset-select"
              value={charset}
              onChange={(e) => onCharsetChange(e.target.value as CharsetKey)}
              aria-label="Choose character set"
            >
              {Object.keys(CHARSETS).map((key) => (
                <option key={key} value={key}>
                  {key}
                </option>
              ))}
            </select>
            <span>{charset.slice(1).split('').join(' ')}</span>
          </div>
        </div>

        <div className="control">
          <label htmlFor="contrast">CONTRAST</label>
          <div className="control-value">
            <span>
              <input
                id="contrast"
                type="range"
                min="50"
                max="150"
                value={contrast}
                onChange={(e) => onContrastChange(Number(e.target.value))}
                aria-label="Adjust contrast"
                aria-valuetext={`${contrast}`}
                style={{ width: '100%', accentColor: 'var(--accent)' }}
              />
            </span>
            <span>{(contrast / 100).toFixed(2)}</span>
          </div>
          <div className="track">
            <b style={{ width: `${((contrast - 50) / 100) * 100}%` }}></b>
          </div>
        </div>

        <div className="control">
          <button className="btn btn-export" onClick={onExport}>
            Export
          </button>
        </div>
      </div>
    </div>
  )
}