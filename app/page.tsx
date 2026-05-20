"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import "react-quill/dist/quill.snow.css";

const ReactQuill = dynamic(
  () => import("react-quill"),
  { ssr: false }
);

export default function Home() {
  const [titulo, setTitulo] = useState("");
  const [contenido, setContenido] = useState("");
  const [articulos, setArticulos] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState("");

  // Cargar artículos al iniciar
  useEffect(() => {
    cargarArticulos();
  }, []);

  const cargarArticulos = async () => {
    try {
      const response = await fetch("/api/articulos");
      const data = await response.json();
      setArticulos(data);
    } catch (error) {
      console.error("Error al cargar:", error);
    }
  };

  const handleGuardar = async () => {
    if (!titulo.trim() || !contenido.trim()) {
      setMensaje("❌ Título y contenido son requeridos");
      return;
    }

    setCargando(true);
    setMensaje("");

    try {
      const response = await fetch("/api/articulos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          titulo,
          contenido,
        }),
      });

      if (!response.ok) throw new Error("Error al guardar");

      setMensaje("✅ Artículo guardado exitosamente");
      setTitulo("");
      setContenido("");
      cargarArticulos();
    } catch (error) {
      setMensaje("❌ Error al guardar el artículo");
      console.error(error);
    } finally {
      setCargando(false);
    }
  };

  const modules = {
    toolbar: [
      ["bold", "italic", "underline", "strike"],
      [{ color: [] }, { background: [] }],
      [{ list: "ordered" }, { list: "bullet" }],
      [{ align: [] }],
      [{ header: [1, 2, 3, 4, 5, 6, false] }],
      [{ size: ["small", false, "large", "huge"] }],
      ["link", "image", "video", "blockquote", "code-block"],
      ["clean"],
    ],
  };

  return (
    <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
      <h1>📝 Editor CMS con PostgreSQL</h1>

      {/* Formulario */}
      <div
        style={{
          backgroundColor: "#f9f9f9",
          padding: "20px",
          borderRadius: "8px",
          marginBottom: "30px",
          border: "1px solid #ddd",
        }}
      >
        <h2>Crear nuevo artículo</h2>

        <input
          type="text"
          placeholder="Título del artículo"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "15px",
            border: "1px solid #ccc",
            borderRadius: "5px",
            fontSize: "16px",
          }}
        />

        <ReactQuill
          theme="snow"
          value={contenido}
          onChange={setContenido}
          modules={modules}
          placeholder="Escribe tu contenido aquí..."
          style={{
            height: "400px",
            marginBottom: "100px",
            backgroundColor: "white",
            borderRadius: "8px",
          }}
        />

        <button
          onClick={handleGuardar}
          disabled={cargando}
          style={{
            padding: "12px 30px",
            backgroundColor: cargando ? "#ccc" : "#007bff",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: cargando ? "not-allowed" : "pointer",
            fontSize: "16px",
            fontWeight: "bold",
          }}
        >
          {cargando ? "⏳ Guardando..." : "💾 Guardar Artículo"}
        </button>

        {mensaje && (
          <p
            style={{
              marginTop: "10px",
              fontSize: "16px",
              fontWeight: "bold",
            }}
          >
            {mensaje}
          </p>
        )}
      </div>

      {/* Lista de artículos */}
      <div>
        <h2>Artículos guardados ({articulos.length})</h2>

        {articulos.length === 0 ? (
          <p style={{ color: "#999" }}>No hay artículos aún</p>
        ) : (
          <div>
            {articulos.map((articulo) => (
              <div
                key={articulo.id}
                style={{
                  backgroundColor: "#f5f5f5",
                  padding: "15px",
                  marginBottom: "15px",
                  borderRadius: "8px",
                  border: "1px solid #ddd",
                }}
              >
                <h3>{articulo.titulo}</h3>
                <p style={{ color: "#666", fontSize: "14px" }}>
                  {new Date(articulo.createdAt).toLocaleDateString("es-ES")}
                </p>
                <div
                  style={{
                    marginTop: "10px",
                    padding: "10px",
                    backgroundColor: "white",
                    borderRadius: "5px",
                  }}
                  dangerouslySetInnerHTML={{ __html: articulo.contenido }}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}