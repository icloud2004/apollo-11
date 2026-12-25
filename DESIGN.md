# Dirección visual

La fotografía de la misión guía la composición. La instrumentación de 1969 sirve para leer tiempos, distancias y etapas del viaje.

## Portada

Luna parcialmente iluminada a la derecha y título a la izquierda. La Tierra aparece en segundo plano sobre el título y se aleja al iniciar la lectura. En móvil queda a la izquierda del arco lunar. La Tierra gira sola con un halo atmosférico azul que se atenúa en el lado nocturno. Solo la Luna responde al arrastre. Mantener visibles el selector de idioma y la entrada al recorrido.

## Estilo e interacción

En la entrada animada, la Tierra y la Luna aparecen en secuencia y el texto gana contraste hasta llegar al enlace de exploración. La Tierra sigue el plano lejano del cielo con un desplazamiento máximo de 7 px por eje (3 px en móvil). El modo reducido muestra directamente la composición final.

El cierre reúne la firma orbital, la autoría y el repositorio sobre el cielo estrellado. Las fuentes se agrupan por archivo, fotografías y sonido. Los logotipos monocromos enlazan a las tecnologías utilizadas. La Tierra del Apollo 17 identifica el archivo de la misión.

Entre el alunizaje y la caminata, una captura del Eagle acompaña dos opciones: pilotar el módulo o seguir leyendo. La invitación forma parte del capítulo del alunizaje. El símbolo orbital enmarca una abertura transparente al cambiar de página. La órbita naranja invierte el sentido al volver. Las cinco barras del sonido reaccionan a la mezcla del juego. Con movimiento reducido se omite la transición y las barras permanecen estáticas.

La cámara del Eagle sigue la velocidad vertical con inercia y conserva en pantalla las dos marcas de aterrizaje. La luz de la tobera, los propulsores laterales y el polvo muestran el efecto de los controles. Con movimiento reducido se omiten las vibraciones, las partículas y la secuencia de contacto.

En el simulador, solo el combustible tiene una barra. Las lecturas peligrosas cambian de color y un globo de Houston junto al Eagle indica la corrección prioritaria. El cielo ilustrativo incluye centelleo, estrellas fugaces y un cometa. El informe conserva las lecturas finales y la huella del aterrizaje hasta reiniciar.

El sombreado exterior de la portada se desvanece desde un 60 % de opacidad. La sombra interior sigue el disco en ambas versiones. En móvil, la máscara inferior se funde con el cielo antes del título.

La Luna de portada se dibuja exclusivamente en 3D bajo una luz fija. El arrastre gira la superficie 360° en horizontal y hasta ±60° en vertical, manteniendo el disco en su sitio. Al soltarla, la oscilación de ±15° se reanuda de inmediato en ciclos de 65 segundos mientras se amortigua la inercia del gesto. Con el cielo pausado o movimiento reducido solo responde al arrastre. Las cinco barras responden a la pista con Web Audio. Sin analizador, una animación indica la reproducción. En pausa o con movimiento reducido permanecen estáticas.

Los retratos, las miniaturas y las fotografías del regreso se funden con el fondo mediante máscaras CSS. Los ajustes de contraste y saturación son solo de presentación. El visor muestra las imágenes sin estos efectos.

Los vídeos muestran los controles bajo la imagen para dejar libres los subtítulos. El tiempo indica la posición en el fragmento. El selector ofrece ES, EN y — (sin subtítulos). Se puede volver a los controles nativos, que también funcionan sin JavaScript.

- Fondo `#050505`, texto `#F2F0EB`, acentos `#FF5722`.
- Cielo ilustrativo en cinco planos sobre azul casi negro: una franja diagonal de polvo y cuatro capas de estrellas. Hasta 1800 estrellas según el área de pantalla, con halos suaves y destellos reservados a las más luminosas. El ratón desplaza las estrellas en sentido opuesto y realza su brillo local. La caminata lunar conserva el fondo negro y las estrellas regresan en los créditos. Sin movimiento con `prefers-reduced-motion`.
- El polvo interestelar y las agrupaciones estelares son ilustraciones generadas en Canvas, sin correspondencia con un mapa astronómico. El menú de capítulos permite pausar la animación del fondo y recuerda la elección en el navegador.
- Space Grotesk para títulos, Inter para lectura e IBM Plex Mono para datos.
- Desplazamiento nativo, foco visible y audio desactivado al inicio.
- En la barra, junto al sonido, el botón de estrellas abre Animaciones. Permite seguir `prefers-reduced-motion` (Automático, por defecto), activar los efectos o reducirlos. La preferencia `apollo-motion` se comparte entre idiomas y con EAGLE. La pausa del cielo es independiente. El toque ilumina y desplaza las estrellas sin capturar el gesto.

## Composición y escala

La portada se lee como un fotograma. En escritorio, dejar el tercio izquierdo en sombra para el título y la fecha. En móvil, situar el arco lunar arriba y el texto debajo. Conservar el borde iluminado al recortar. La primera transición seguirá ese arco al acercarse a la superficie.

`src/styles/global.css` centraliza las decisiones compartidas:

- `.container`: ancho de contenido máximo de 90rem y márgenes internos de 1.25 a 5rem. La fotografía podrá ocupar toda la pantalla.
- `--display`: título en peso 600, de 2.5 a 10rem. `--body`: lectura e idioma. `--data`: fechas y valores documentados en gris `#B5B4B0`.
- `--signal`: naranja para acciones. El subrayado identifica enlaces incluso sin distinguir el color.
- `--gap`: separación de 1 a 2rem dentro del grupo de texto. `--duration`: 180ms para controles y 0ms con movimiento reducido.
- `--chapter-space`: separación entre capítulos, de 3.5 a 7rem. Los enlaces de fuentes se muestran en gris y subrayados para distinguirlos de las acciones del recorrido.
- En la trayectoria, la línea naranja sigue a la nave y el tramo pendiente se mantiene punteado. En móvil, los tres hitos del reloj MET marcan la salida, el punto medio y la llegada. Con movimiento reducido se muestra la ruta completa en reposo.
- En escritorio, el Saturn V permanece a la derecha del texto. La pieza actual destaca sobre las anteriores y las siguientes se insinúan en sombra.
- El Saturn V separa ligeramente los módulos para identificar la pieza descrita. Es una vista ilustrativa, no una simulación de la secuencia de vuelo. Con movimiento reducido se mantienen el brillo y el indicador naranja sin desplazar las piezas.

Fuentes locales distribuidas por Fontsource bajo SIL OFL 1.1: [Space Grotesk](https://fontsource.org/fonts/space-grotesk), [Inter](https://fontsource.org/fonts/inter) e [IBM Plex Mono](https://fontsource.org/fonts/ibm-plex-mono).
