interface GoogleMapProps {
  lat: number;
  lng: number;
  zoom: number;
  height: number;
}



export default async function GoogleMap({ lat, lng, zoom, height }: GoogleMapProps) {
  const src = `https://www.google.com/maps?q=${lat},${lng}&z=${zoom}&output=embed`;

  return (
    <div className="rounded shadow-sm overflow-hidden w-100" style={{ height, minHeight: 380 }}>
      <iframe
        src={src}
        height="100%"
        width="100%"
        style={{ border: 0 }}
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      ></iframe>
    </div>
  )
}