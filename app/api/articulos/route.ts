import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { titulo, contenido } = body;

    if (!titulo || !contenido) {
      return Response.json(
        { error: "Título y contenido son requeridos" },
        { status: 400 }
      );
    }

    const articulo = await prisma.articulo.create({
      data: {
        titulo,
        contenido,
      },
    });

    return Response.json(articulo, { status: 201 });
  } catch (error) {
    console.error("Error en POST:", error);
    return Response.json(
      { error: "Error al guardar", details: String(error) },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const articulos = await prisma.articulo.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });
    return Response.json(articulos);
  } catch (error) {
    console.error("Error en GET:", error);
    return Response.json(
      { error: "Error al obtener artículos", details: String(error) },
      { status: 500 }
    );
  }
}