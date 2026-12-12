import { logoOnError } from '../lib/images.js'

// fallback: lo que muestra la carta sin foto subida (ilustración o logo).
export default function PhotoField({ photo, fallback }) {
  const src = photo.url || fallback
  return (
    <div className="photo">
      {src && <img key={src} className="photo-img" src={src} onError={logoOnError} alt="" />}
      {photo.busy ? (
        <p className="uploading" role="status">
          <span className="spinner" /> Subiendo foto…
        </p>
      ) : (
        <div className="photo-btns">
          <label className="btn">
            {photo.url ? 'Cambiar foto' : 'Subir foto'}
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                photo.pick(e.target.files[0])
                e.target.value = '' // permite volver a elegir el mismo archivo
              }}
            />
          </label>
          {photo.url && (
            <button type="button" className="ghost" onClick={photo.clear}>
              Quitar foto
            </button>
          )}
        </div>
      )}
    </div>
  )
}
