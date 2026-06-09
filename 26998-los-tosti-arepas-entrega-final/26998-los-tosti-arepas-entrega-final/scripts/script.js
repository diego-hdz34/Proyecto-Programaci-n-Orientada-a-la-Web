document.addEventListener('DOMContentLoaded', () => {
    
    // ===== EMPEZAR PARTIDA =======

    // Estadísticas del juego (actualizadas pt 4 taller )
    let estadisticas = {
        pedidosCompletados: 0,
        pedidosFallidos: 0,
        combinacionesPopularesCompletadas: 0,
        pedidosPersonalizadosCompletados: 0,
        totalGanado: 0,
        totalFamaGanada: 0,
        clientesAtendidos: 0, // Nueva estadística
        clientesNoAtendidos: 0, // Nueva estadística
        totalPacienciaDespachados: 0, // Para calcular el promedio de paciencia
        pedidosConPacienciaRegistrada: 0 // Para calcular el promedio de paciencia
    };

    actualizarEstadisticasUI(); // Llama a la función para inicializar las estadísticas en la UI

    // ===== VARIABLES GLOBALES DEL JUEGO =====
    let saldo = 120;
    let nextClienteId = 0;
    let fama = 0;
    let juegoPausado = false;
    let clientesEnEspera = [];
    let pedidoActual = null;
    let masaActual = null;
    let arepaEnCoccion = null;
    let arepaEnPreparacion = null;
    
    
    
    // ===== SISTEMA DE INVENTARIO =====

    let inventario = {
        // Ingredientes básicos
        'Harina pan': 0,
        'Harina integral': 0,
        'mayonesa': 0,
        'spicy': 0,
        'tomate': 0,
        'arroz': 0,
        'mantequilla': 0,
        'platano maduro': 0,
        // Ingredientes del freezer
        'jamon': 0,
        'queso amarillo': 0,
        'queso guayanés': 0,
        'queso blanco': 0,
        'pollo': 0,
        'carne mechada': 0,
        'caraotas negras': 0,
        // Ingredientes adicionales del HTML
        'aguacate': 0,
        'huevo revuelto': 0,
        'carne asada': 0,
        // Masas preparadas
        'Masa de Harina pan': 0,
        'Masa de Harina integral': 0,
        // Arepas cocinadas
        'Arepa de Harina pan': 0,
        'Arepa de Harina integral': 0
    };
    
    // Mapeo de imágenes para el inventario
    const imagenesInventario = {
        'Harina pan': 'images/harinaPan.png',
        'Harina integral': 'images/harinaIntegral.png',
        'mayonesa': 'images/mayonesa.png.png',
        'spicy': 'images/salsaPicante.png.png',
        'tomate': 'images/tomate.png',
        'arroz': 'images/arroz.png',
        'mantequilla': 'images/mantequilla.png',
        'jamon': 'images/jamon.png',
        'caraotas negras': 'images/caraota.png',
        'queso amarillo': 'images/quesoAmarillo.png',
        'queso guayanés': 'images/quesoGuayanes.png',
        'queso blanco': 'images/queso.png',
        'pollo': 'images/pollo.png',
        'carne mechada': 'images/CarneMechada.png',
        'aguacate': 'images/aguacate.png.png',
        'huevo revuelto': 'images/huevos.png',
        'carne asada': 'images/pernil.png',
        'platano maduro': 'images/platanoMaduro.png',
        'Masa de Harina pan': 'images/masa-harina.PNG',
        'Masa de Harina integral': 'images/masa-integral.PNG',
        'Arepa de Harina pan': 'images/arepaCocinada.png',
        'Arepa de Harina integral': 'images/arepaCocinada.png'
    };






    
    // Mapeo de imágenes para combinaciones populares
    const imagenesCombinacionesPopulares = {
    'Reina Pepeada': 'images/arepaReinaPepeada.png',
    'Dominó': 'images/arepaDomino.png',
    'Pelúa': 'images/arepaPelua.png',
    'Pabellón': 'images/arepaPabellon.png',
    'Rumbera': 'images/arepaRumbera.png',
    'Sifrina': 'images/arepaSifrina.png',
    'Catira': 'images/arepaCatira.png',
    'Llanera': 'images/arepaLlanera.PNG',
    'Vegetariana': 'images/arepaVegetariana.png',
    'Deportista': 'images/arepaDeportista.png',
    'Hawaiana': 'images/arepaHawaiana.png',
    'Criolla': 'images/arepaCriolla.png',
    'Mixta': 'images/arepaMixta.png',
    'Saludable': 'images/arepaSaludable.png',
    'Carnívora': 'images/arepaCarnivora.png'
};

    // Elementos del DOM
    const listaClientesUL = document.querySelector('.lista-clientes');
    const carritoItems = document.querySelector('.carrito-items');
    const carritoCount = document.querySelector('.carrito-count');
    const totalPrice = document.querySelector('.total-price');
    const pauseButton = document.getElementById('pause-button');
    const botonDespachar = document.getElementById('boton-despachar');
    const mensajeColaVacia = document.getElementById('mensaje-cola-vacia');
    
    // Arrays de recursos
    const clienteImages = [
        'images/cliente1.png',
        'images/cliente2.png',
        'images/cliente3.png'
    ];

    const clientesEspecialesImages = [
        'images/clientesEspeciales/clienteCatador.png',
        'images/clientesEspeciales/clienteInfluencer.png',
        'images/clientesEspeciales/clienteFamoso.png'
    ]




    // ===== SISTEMA SERVIDORES PARA EL TALLER =====



    // VARIABLES
    const SERVER_URL = "https://arepa-rush.deno.dev";
    
    let heartbeatInterval = null;

    let eventSource = null;
    let currentUser = null;
    let areperaID = null;
    //tuve que generar uno al azar para que no diera conflicto a cada rato
    function generarRestaurantId() {
        return Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
    const restaurantId = generarRestaurantId();
    console.log(restaurantId);
    const areperaNameError = document.getElementById('username-error');
    const joinServer = document.getElementById('join-server');

    let mercadoSocket = null;

    function conectarMercadoWebSocket() {
        if (mercadoSocket) {
            mercadoSocket.close();
        }
        mercadoSocket = new WebSocket(`wss://arepa-rush.deno.dev/market?restaurantId=${restaurantId}`);

        mercadoSocket.onopen = () => {
            console.log('Conectado al Mercal (WebSocket)');
        };

        mercadoSocket.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                if (data && data.prices) {
                    actualizarPreciosTienda(data.prices);
                    mostrarNotificacion('¡Precios del mercado actualizados!', 'exito');
                }
                if (data && data.type === "buy_confirm") {
                    if (data.success) {
                        // Actualizar inventario y saldo
                        for (const ingrediente in data.newInventory) {
                            if (inventario.hasOwnProperty(ingrediente)) {
                                inventario[ingrediente] = data.newInventory[ingrediente];
                            }
                        }
                        setSaldo(data.newCapital);
                        actualizarInventarioUI();
                        actualizarCarritoUI();
                        mostrarNotificacion(`¡Compra exitosa! Gastaste $${data.cost.toFixed(2)}`, 'exito');
                        carrito = [];
                    } else {
                        mostrarNotificacion(`Compra fallida: ${data.reason}`, 'error');
                    }
                    // Rehabilitar el botón de compra
                    const checkoutBtn = document.querySelector('.checkout-btn');
                    if (checkoutBtn) checkoutBtn.disabled = false;
                }
            } catch (e) {
                console.error('Error procesando mensaje del mercado:', e);
            }
        };

        mercadoSocket.onerror = (error) => {
            console.error('Error en el WebSocket del mercado:', error);
        };

        mercadoSocket.onclose = () => {
            console.log('WebSocket del mercado cerrado. Reconectando en 5 segundos...');
            setTimeout(conectarMercadoWebSocket, 5000);
        };
    }

    function actualizarPreciosTienda(nuevosPrecios) {
        for (const ingrediente in nuevosPrecios) {
            if (ingredientesTienda[ingrediente]) {
                ingredientesTienda[ingrediente].precio = nuevosPrecios[ingrediente];
            }
        }
        actualizarCarritoUI(); // Para que se vean los nuevos precios en el carrito
        // Si tienes una función para refrescar la tienda, llámala aquí también
    }




    //FUNCIONES

   
    function conectToSSE() {
    if(eventSource) {
        eventSource.close();
    }

    eventSource = new EventSource(`${SERVER_URL}/register?restaurantId=${restaurantId}`);

    eventSource.onopen = () => {
        console.log('Conectado al servidor SSE.');
    };

    eventSource.onerror = (error) => {
        console.log('Conexión SSE cerrada o error:', error);
    };

    eventSource.addEventListener('register', (event) => {
        const data = JSON.parse(event.data);
        if(data.restaurantId) {
            areperaID = data.restaurantId;
            console.log('Arepera registrada con ID: ', areperaID);
            // Si necesitamos hacer algo después de obtener el areperaId iria aca!!!!!
        }
    });

    eventSource.addEventListener('new_customer', (event) => {
        try {
            const data = JSON.parse(event.data);
            console.log('Nuevo cliente recibido:', data);
    
            if (data && data.id && data.order) {
                const clienteParaAgregar = {
                    cliente: data.id,
                    nombre: data.name || `Cliente ${data.id}`, 
                    order: data.order, 
                    tiempoEsperaMaximo: data.patience || 30000, 
                    esVIP: data.type !== 'normal', 
                    upset: data.upset || false, 



                    masa: '', 
                    ingredientes: [], 
                    tiempoLlegada: Date.now(), 
                    completado: false,
                    esCombinacionPopular: data.type !== 'normal', 
                    patienceRate: data.patienceRate || 1 
                };
    
                agregarCliente(clienteParaAgregar);
    
            } else {
                console.warn('La data del evento new_customer no tiene el formato esperado:', data);
            }
    
        } catch (error) {
            console.error('Error procesando el evento new_customer:', error);
        }
    });

    eventSource.addEventListener('ping', (event) => {
        console.log("ping recibido");
    });

    eventSource.addEventListener('customer_attended', (event) => {
        const data = JSON.parse(event.data);
        console.log("recibido el evento de cliente:", data.id, " atendido")
    });

    eventSource.addEventListener('customer_dispatched', (event) => {
        const data = JSON.parse(event.data);
        console.log("recibido el evento de cliente:", data.id, " despachado")
    });

    eventSource.addEventListener('patience_update', (event) => {
        const data = JSON.parse(event.data);
        console.log("cambio de paciencia recibido del cliente:", data.id);
        console.log(data);
        actualizarBarraEsperaConServidor(data);
    });

    eventSource.addEventListener('customer_impatient', (event) => {
        const data = JSON.parse(event.data);
        console.log("se impaciento y se fue el cliente:", data.id);
        console.log(data);
        clienteSeVaConServidor(data.id);
    });

    eventSource.addEventListener('customer_upset', (event) => {
        const data = JSON.parse(event.data);
        console.log("se molesto el cliente:", data.id);
        console.log(data);
        clienteSeMolestaConServidor(data.id);
    });

    eventSource.addEventListener('error', (event) => {
        console.log("la conexion SSE se ha cerrado");
    });


    }

    


    joinServer.addEventListener('submit', async (event) => {
        event.preventDefault();
        const username = "LosTostiarepas";

        try {
            const response = await fetch(`${SERVER_URL}/register`)
                
            if(response.ok) {
                currentUser = username;
                conectToSSE();
                document.getElementById('checkbox-jugar').checked = true; // Activa el juego al unirse correctamente
                conectarMercadoWebSocket(); // Conexión al Mercal
            } else {
                const errorData = await response.json();
            }
        } catch (error) {
            console.error('Error al unirse:', error);
            areperaNameError.textContent = 'No se pudo conectar al servidor. Inténtalo de nuevo.';
        }
        
    })






    // ===== SISTEMA DE AREPA X =====




    
    // Sistema de posts de Arepa X
    let postsArepaX = [
        {
            id: 1,
            usuario: 'ChefArepa',
            fotoPerfil: 'images/profilePic.jpg',
            contenido: '¡Hoy probé una Reina Pepeada en Los Tostiarepas, estaba increíble! 🥑🍗 #ArepaVenezolana #Delicioso',
            likes: 42,
            comentarios: 8,
            tiempo: '2h',
            esTrending: true
        },
        {
            id: 2,
            usuario: 'ArepaLover',
            fotoPerfil: 'images/profilePic.jpg',
            contenido: 'Nada como una buena arepa de queso en la mañana ☀️🧀 #DesayunoVenezolano #QuesoGuayanés',
            likes: 28,
            comentarios: 5,
            tiempo: '4h',
            esTrending: false
        },
        {
            id: 3,
            usuario: 'CocineroPro',
            fotoPerfil: 'images/profilePic.jpg',
            contenido: 'Consejo del día: siempre amasa bien la harina para una arepa perfecta 👨‍🍳 #ConsejosCocina #ArepaPerfecta',
            likes: 67,
            comentarios: 12,
            tiempo: '6h',
            esTrending: true
        }
    ];
    
    const nombresUsuarios = [
        'ChefArepa', 'ArepaLover', 'CocineroPro', 'VenezuelaFood', 'ArepaMaster',
        'CocinaCasera', 'SaborVenezolano', 'ArepaDelDia', 'ChefCasero', 'FoodieVenezuela'
    ];
    
    const frasesPosts = [
        '¡Acabo de hacer la mejor arepa de mi vida! 🥰',
        'Nada como una arepa recién hecha en la mañana ☀️',
        '¿Cuál es tu combinación favorita de arepa? 🤔',
        'Hoy experimenté con nuevos ingredientes, ¡resultó increíble! 👨‍🍳',
        'La arepa es vida, la arepa es amor ❤️',
        'Consejo: siempre usa harina fresca para mejores resultados 💡',
        '¡Mi arepa quedó perfecta hoy! 🎉',
        '¿Alguien más ama las arepas tanto como yo? 😍',
        'Hoy probé una nueva receta, ¡estaba deliciosa! 😋',
        'Las arepas son el desayuno perfecto 🌅'
    ];
    
    const emojisArepa = ['🥑', '🧀', '🍗', '🥚', '🍅', '🥑', '🧈', '🌶️', '🥬', '🥕'];
    
    let postIdCounter = 4;



    // ===== FUNCIONES DE AREPA X =====


    
    function crearPost() {
        const postText = document.getElementById('post-text');
        const contenido = postText.value.trim();
        
        if (contenido.length === 0) {
            mostrarNotificacion('Escribe algo antes de publicar', 'error');
            return;
        }
        
        if (contenido.length > 280) {
            mostrarNotificacion('El post es demasiado largo (máximo 280 caracteres)', 'error');
            return;
        }
        
        const nuevoPost = {
            id: postIdCounter++,
            usuario: 'Tú',
            fotoPerfil: 'images/profilePic.jpg',
            contenido: contenido,
            likes: 0,
            comentarios: 0,
            tiempo: 'Ahora',
            esTrending: false
        };
        
        postsArepaX.unshift(nuevoPost);
        
        postText.value = '';
        
        actualizarFeedArepaX();
        
        setFamaPorcentaje(fama + 3);
        estadisticas.totalFamaGanada += 3;
        
        // Animación del botón
        const postButton = document.getElementById('post-button');
        postButton.textContent = '¡Publicado!';
        postButton.style.background = '#4caf50';
        postButton.style.color = 'white';
        
        setTimeout(() => {
            postButton.textContent = 'Post Arepa X';
            postButton.style.background = '';
            postButton.style.color = '';
        }, 2000);
        
        mostrarNotificacion('¡Post publicado exitosamente! +3 fama', 'exito');
        
        setTimeout(generarPostAutomatico, 15000 + Math.random() * 30000); // Entre 15-45 segundos
    }
    
    function generarPostAutomatico() {
        if (juegoPausado) return;
        
        const usuario = nombresUsuarios[Math.floor(Math.random() * nombresUsuarios.length)];
        const frase = frasesPosts[Math.floor(Math.random() * frasesPosts.length)];
        const emoji = emojisArepa[Math.floor(Math.random() * emojisArepa.length)];
        
        const postAutomatico = {
            id: postIdCounter++,
            usuario: usuario,
            fotoPerfil: 'images/profilePic.jpg',
            contenido: `${frase} ${emoji}`,
            likes: Math.floor(Math.random() * 50) + 5,
            comentarios: Math.floor(Math.random() * 10) + 1,
            tiempo: generarTiempoAleatorio(),
            esTrending: Math.random() < 0.3 // 30% probabilidad de ser trending
        };
        
        postsArepaX.unshift(postAutomatico);
        
        // Mantener solo los últimos 20 posts
        if (postsArepaX.length > 20) {
            postsArepaX = postsArepaX.slice(0, 20);
        }
        
        actualizarFeedArepaX();
        
        setTimeout(generarPostAutomatico, 20000 + Math.random() * 40000); // Entre 20-60 segundos
    }
    
    function generarTiempoAleatorio() {
        const tiempos = ['1m', '3m', '5m', '10m', '15m', '30m', '1h', '2h', '3h'];
        return tiempos[Math.floor(Math.random() * tiempos.length)];
    }
    
    function actualizarFeedArepaX() {
        const postList = document.getElementById('post-list');
        if (!postList) return;
        
        postList.innerHTML = '';
        
        postsArepaX.forEach(post => {
            const li = document.createElement('li');
            li.className = post.esTrending ? 'post trending' : 'post';
            
            const trendingBadge = post.esTrending ? '<span class="trending-badge">🔥 Trending</span>' : '';
            
            li.innerHTML = `
                <img class="user-profile-pick" src="${post.fotoPerfil}" alt="foto-de-perfil"/>
                <div class="post-content">
                    <div class="post-header">
                        <h3>${post.usuario}</h3>
                        <span class="post-time">${post.tiempo}</span>
                        ${trendingBadge}
                    </div>
                    <p>${post.contenido}</p>
                    <div class="post-actions">
                        <button class="like-btn" onclick="darLike(${post.id})">
                            <span class="like-icon">❤️</span>
                            <span class="like-count">${post.likes}</span>
                        </button>
                        <button class="comment-btn" onclick="comentar(${post.id})">
                            <span class="comment-icon">💬</span>
                            <span class="comment-count">${post.comentarios}</span>
                        </button>
                        <button class="share-btn" onclick="compartir(${post.id})">
                            <span class="share-icon">📤</span>
                            Compartir
                        </button>
                    </div>
                </div>
            `;
            
            postList.appendChild(li);
        });
    }
    
    window.darLike = function(postId) {
        const post = postsArepaX.find(p => p.id === postId);
        if (post) {
            post.likes++;
            actualizarFeedArepaX();
            
            if (post.usuario === 'Tú') {
                setFamaPorcentaje(fama + 1);
                estadisticas.totalFamaGanada += 1;
                mostrarNotificacion('¡Alguien dio like a tu post! +1 fama', 'exito');
            }
            
            // Animación del botón
            const likeBtn = event.target.closest('.like-btn');
            if (likeBtn) {
                likeBtn.classList.add('liked');
                setTimeout(() => likeBtn.classList.remove('liked'), 500);
            }
        }
    };

    window.comentar = function(postId) {
        const post = postsArepaX.find(p => p.id === postId);
        if (post) {
            post.comentarios++;
            actualizarFeedArepaX();
            
            if (post.usuario === 'Tú') {
                setFamaPorcentaje(fama + 2);
                estadisticas.totalFamaGanada += 2;
                mostrarNotificacion('¡Alguien comentó en tu post! +2 fama', 'exito');
            }
            
            // Animación del botón
            const commentBtn = event.target.closest('.comment-btn');
            if (commentBtn) {
                commentBtn.classList.add('commented');
                setTimeout(() => commentBtn.classList.remove('commented'), 500);
            }
        }
    };

    window.compartir = function(postId) {
        const post = postsArepaX.find(p => p.id === postId);
        if (post) {
            if (post.usuario === 'Tú') {
                setFamaPorcentaje(fama + 5);
                estadisticas.totalFamaGanada += 5;
                mostrarNotificacion('¡Tu post se está compartiendo! +5 fama', 'exito');
            }
            
            // Animación del botón
            const shareBtn = event.target.closest('.share-btn');
            if (shareBtn) {
                shareBtn.classList.add('shared');
                setTimeout(() => shareBtn.classList.remove('shared'), 500);
            }
            
            mostrarNotificacion('¡Post compartido exitosamente!', 'exito');
        }
    };

    function generarPostPorPedidoCompletado(pedido) {
        const frasesExito = [
            `¡Acabo de completar un pedido de ${pedido.nombre}! 🎉`,
            `Pedido ${pedido.nombre} entregado con éxito 👨‍🍳`,
            `¡${pedido.nombre} lista y entregada! 😋`,
            `Otro pedido exitoso: ${pedido.nombre} ✅`,
            `¡${pedido.nombre} completada perfectamente! 🏆`
        ];
        
        const frase = frasesExito[Math.floor(Math.random() * frasesExito.length)];
        const emoji = emojisArepa[Math.floor(Math.random() * emojisArepa.length)];
        
        const postExito = {
            id: postIdCounter++,
            usuario: 'Tú',
            fotoPerfil: 'images/profilePic.jpg',
            contenido: `${frase} ${emoji}`,
            likes: Math.floor(Math.random() * 20) + 10,
            comentarios: Math.floor(Math.random() * 5) + 2,
            tiempo: 'Ahora',
            esTrending: Math.random() < 0.4
        };
        
        postsArepaX.unshift(postExito);
        actualizarFeedArepaX();
        
        setFamaPorcentaje(fama + 8);
        estadisticas.totalFamaGanada += 8;
        
        mostrarNotificacion('¡Post de éxito generado automáticamente! +8 fama', 'exito');
    }






    
    // Ingredientes disponibles para pedidos
    const ingredientesDisponibles = [
        'pollo', 'mayonesa', 'spicy', 'tomate', 'arroz', 'mantequilla', 
        'jamon', 'queso amarillo', 'queso guayanés', 'queso blanco', 'platano maduro', 'carne mechada',
        'aguacate', 'huevo revuelto', 'carne asada', 'Harina pan', 'Harina integral',
        'caraotas negras'
    ];



    
    // ===== SISTEMA CARRITO =====




    let carrito = [];
    const ingredientesTienda = {
        'Harina pan': { precio: 2.50, imagen: 'images/harinaPan.png' },
        'Harina integral': { precio: 3.00, imagen: 'images/harinaIntegral.png' },
        'mayonesa': { precio: 1.50, imagen: 'images/mayonesa.png.png' },
        'spicy': { precio: 1.75, imagen: 'images/salsaPicante.png.png' },
        'tomate': { precio: 1.00, imagen: 'images/tomate.png' },
        'arroz': { precio: 1.00, imagen: 'images/arroz.png' },
        'mantequilla': { precio: 2.00, imagen: 'images/mantequilla.png' },
        'jamon': { precio: 3.50, imagen: 'images/jamon.png' },
        'caraotas negras': { precio: 2.00, imagen: 'images/caraota.png' },
        'queso amarillo': { precio: 3.75, imagen: 'images/quesoAmarillo.png' },
        'queso guayanés': { precio: 4.00, imagen: 'images/quesoGuayanes.png' },
        'queso blanco': { precio: 3.25, imagen: 'images/queso.png' },
        'pollo': { precio: 4.50, imagen: 'images/pollo.png' },
        'carne mechada': { precio: 5.00, imagen: 'images/CarneMechada.png' },
        'aguacate': { precio: 2.25, imagen: 'images/aguacate.png.png' },
        'huevo revuelto': { precio: 1.80, imagen: 'images/huevos.png' },
        'platano maduro': { precio: 1.00, imagen: 'images/platanoMaduro.png' },
        'carne asada': { precio: 4.75, imagen: 'images/pernil.png' }
    };




    
    // ===== SISTEMA DE MASA =====





    const tiposMasa = {
        'Masa de Harina pan': { imagen: 'images/masa-harina.PNG', tiempoCoccion: 15000, nombreCorto: 'Harina pan' },
        'Masa de Harina integral': { imagen: 'images/masa-integral.PNG', tiempoCoccion: 17000, nombreCorto: 'Harina integral' }
    };
    
    // Mapeo entre el texto del botón y el nombre interno de masa
    const mapeoBotonMasa = {
        'Masa de Harina pan': 'Masa de Harina pan',
        'Masa Integral': 'Masa de Harina integral',
        'Masa de Harina integral': 'Masa de Harina integral'
    };
    
    let currentImageIndex = 0;
    
    // Mapeo de nombres del HTML al inventario
    const mapeoNombres = {
        'Queso Amarillo': 'Queso amarillo',
        'Queso Guayanes': 'Queso guayanés'
    };

    function obtenerNombreInventario(nombreHTML) {
        return mapeoNombres[nombreHTML] || nombreHTML;
    }

    // configurar event listeners de masa
    
    function configurarEventListenersMasa() {
        
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('select-masa')) {
                const nombreMasa = e.target.textContent;
                seleccionarMasa(nombreMasa);
            }
        });
        
        document.addEventListener('click', (e) => {
            if (e.target.closest('#arepa-section')) {
                if (e.target.textContent === 'amasar') {
                    amasarMasa();
                } else if (e.target.textContent === 'guardar masa') {
                    guardarMasa();
                }
            }
        });
        
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('delete-button') || e.target.closest('#trash-function')) {
                limpiarMasa();
            }
        });
    }
    




    // ===== FUNCIONES DEL RELOJ Y UI =====

    
    function actualizarReloj() {
        if (juegoPausado) return;
        
        const ahora = new Date();
        const horas = ahora.getHours().toString().padStart(2, '0');
        const minutos = ahora.getMinutes().toString().padStart(2, '0');
        const segundos = ahora.getSeconds().toString().padStart(2, '0');
        const horaActualElement = document.getElementById('hora-actual');
        if (horaActualElement) {
            horaActualElement.textContent = `${horas}:${minutos}:${segundos}`;
        }
    }

    function setFamaPorcentaje(valor) {
        fama = Math.max(0, Math.min(100, valor));
        const famaBarraInner = document.getElementById('fama-barra-inner');
        const famaPorcentajeSpan = document.getElementById('fama-porcentaje');

        if (famaBarraInner) {
            famaBarraInner.style.width = fama + '%';
        }
        if (famaPorcentajeSpan) {
            famaPorcentajeSpan.textContent = fama + '%';
        }
    }

    function setSaldo(valor) {
        saldo = valor;
        document.getElementById('saldo-monto').textContent = '$' + saldo;
    }

    // NUEVA FUNCION PARA ACTUALIZAR ESTADÍSTICAS (TALLER)
    function actualizarEstadisticasUI() {
        const attendedCustomersSpan = document.getElementById('attended-customers-count');
        const unattendedCustomersSpan = document.getElementById('unattended-customers-count');
        const averagePatienceSpan = document.getElementById('average-patience-percentage');

        if (attendedCustomersSpan) {
            attendedCustomersSpan.textContent = estadisticas.clientesAtendidos;
        }
        if (unattendedCustomersSpan) {
            unattendedCustomersSpan.textContent = estadisticas.clientesNoAtendidos;
        }

        if (averagePatienceSpan) {
            let promedioPaciencia = 0;
            if (estadisticas.pedidosConPacienciaRegistrada > 0) {
                promedioPaciencia = (estadisticas.totalPacienciaDespachados / estadisticas.pedidosConPacienciaRegistrada).toFixed(0);
            }
            averagePatienceSpan.textContent = `${promedioPaciencia}%`;
        }
    }

    // ===== SISTEMA DE CLIENTES Y PEDIDOS =====




    
    const tiposMasaDisponibles = [
        'Harina pan',
        'Harina integral'
    ];
    
    const combinacionesPopulares = [
        {
            nombre: 'Reina Pepeada',
            masa: 'Harina pan',
            ingredientes: ['aguacate', 'pollo', 'mayonesa']
        },
        {
            nombre: 'Dominó',
            masa: 'Harina pan',
            ingredientes: ['queso guayanés', 'caraotas negras']
        },
        {
            nombre: 'Pelúa',
            masa: 'Harina pan',
            ingredientes: ['carne mechada', 'queso amarillo']
        },
        {
            nombre: 'Pabellón',
            masa: 'Harina pan',
            ingredientes: ['carne mechada', 'queso blanco', 'aguacate']
        },
        {
            nombre: 'Rumbera',
            masa: 'Harina pan',
            ingredientes: ['carne asada', 'queso amarillo', 'tomate']
        },
        {
            nombre: 'Sifrina',
            masa: 'Harina pan',
            ingredientes: ['jamon', 'queso amarillo', 'aguacate']
        },
        {
            nombre: 'Catira',
            masa: 'Harina pan',
            ingredientes: ['pollo', 'queso amarillo', 'mayonesa']
        },
        {
            nombre: 'Llanera',
            masa: 'Harina pan',
            ingredientes: ['carne mechada', 'queso blanco', 'huevo revuelto']
        },
        {
            nombre: 'Vegetariana',
            masa: 'Harina integral',
            ingredientes: ['aguacate', 'tomate', 'queso blanco']
        },
        {
            nombre: 'Deportista',
            masa: 'Harina integral',
            ingredientes: ['pollo', 'aguacate', 'tomate']
        },
        {
            nombre: 'Hawaiana',
            masa: 'Harina pan',
            ingredientes: ['jamon', 'queso amarillo', 'tomate']
        },
        {
            nombre: 'Criolla',
            masa: 'Harina pan',
            ingredientes: ['carne mechada', 'aguacate', 'tomate']
        },
        {
            nombre: 'Mixta',
            masa: 'Harina pan',
            ingredientes: ['pollo', 'jamon', 'queso amarillo']
        },
        {
            nombre: 'Saludable',
            masa: 'Harina integral',
            ingredientes: ['aguacate', 'tomate', 'huevo revuelto']
        },
        {
            nombre: 'Carnívora',
            masa: 'Harina pan',
            ingredientes: ['carne mechada', 'carne asada', 'queso blanco']
        }
    ];

    function generarIngredientesAleatorios() {
        const numIngredientes = Math.floor(Math.random() * 3) + 2; // 2-4 ingredientes
        const ingredientes = [];
        
        // Asegurar que no haya ingredientes duplicados
        const ingredientesDisponiblesCopia = [...ingredientesDisponibles];
        
        for (let i = 0; i < numIngredientes; i++) {
            if (ingredientesDisponiblesCopia.length === 0) break;
            
            const randomIndex = Math.floor(Math.random() * ingredientesDisponiblesCopia.length);
            const ingrediente = ingredientesDisponiblesCopia.splice(randomIndex, 1)[0];
            ingredientes.push(ingrediente);
        }
        return ingredientes;
    }
    
    function generarPedidoAleatorio() {
        // 70% probabilidad de usar combinación popular, 30% de pedido aleatorio
        const usarCombinacionPopular = Math.random() < 0.7;

        // 10% de ser un cliente VIP
        const esClienteVIP = Math.random() < 0.1;
        
        if (usarCombinacionPopular && combinacionesPopulares.length > 0) {
            // Combinacion Popular
            const combinacion = combinacionesPopulares[Math.floor(Math.random() * combinacionesPopulares.length)];
            
            return {
                cliente: nextClienteId,
                nombre: combinacion.nombre,
                masa: combinacion.masa,
                ingredientes: [...combinacion.ingredientes],
                tiempo: Date.now(),
                completado: false,
                esCombinacionPopular: true,
                esVIP: esClienteVIP
            };
        } else {
            const masa = tiposMasaDisponibles[Math.floor(Math.random() * tiposMasaDisponibles.length)];
            const numIngredientes = Math.floor(Math.random() * 3) + 2; // 2-4 ingredientes
            const pedido = [];
            
            // Asegurar que no haya ingredientes duplicados
            const ingredientesDisponiblesCopia = [...ingredientesDisponibles];
            
            for (let i = 0; i < numIngredientes; i++) {
                if (ingredientesDisponiblesCopia.length === 0) break;
                
                const randomIndex = Math.floor(Math.random() * ingredientesDisponiblesCopia.length);
                const ingrediente = ingredientesDisponiblesCopia.splice(randomIndex, 1)[0];
                pedido.push(ingrediente);
            }
            
            return {
                cliente: nextClienteId,
                nombre: `Arepa Personalizada`,
                masa: masa,
                ingredientes: pedido,
                tiempo: Date.now(),
                completado: false,
                esCombinacionPopular: false,
                esVIP: esClienteVIP
            };
        }
    }

    function ordenarIngredientes(porciones) {
        const ingredientesOrdenados = [];

        for (const ingrediente in porciones) {
            if(porciones.hasOwnProperty(ingrediente)) {
                const cantidad = porciones[ingrediente];

                for (let i = 0; i < cantidad; i++) {
                    ingredientesOrdenados.push(ingrediente);
                }
            }
        }

        return ingredientesOrdenados;
    }

    function agregarCliente(clienteData) {
        if (juegoPausado) return;
    
        const maxClientes = 3;
        const clientesUI = listaClientesUL.querySelectorAll('.cliente');
    
        let pedido = clienteData;

        if (clienteData) {
            pedido.cliente = clienteData.cliente;
            pedido.nombreCliente = clienteData.nombre;
            pedido.nombre = clienteData.order.type;
            if(clienteData.order.preparation === 'asada') {
                pedido.masa = 'Harina integral';
            } else {
                pedido.masa = 'Harina pan';
            }

            
            pedido.ingredientes = ordenarIngredientes(clienteData.order.portions);
            pedido.esCombinacionPopular = true;

            pedido.tiempoLlegada = clienteData.tiempoLlegada;
            pedido.tiempoEsperaMaximo = clienteData.tiempoEsperaMaximo; //quiero que el tiempo de espera sea mas o menos de 1:45 mins si el numero de paciencia es 100
            pedido.completado = clienteData.completado;
            pedido.esVIP = clienteData.esVIP;
            pedido.upset = clienteData.upset;
            pedido.patienceRate = clienteData.patienceRate;
    
        } else {
            // Lógica antigua para generar un cliente aleatorio si no se recibe ninguno del servidor, quiero que se pueda jugar offline tambien
            pedido = generarPedidoAleatorio();
            pedido.tiempoLlegada = Date.now();
            pedido.tiempoEsperaMaximo = 105000;
            pedido.upset = false;
            pedido.patienceRate = 1;
            
            if (pedido.cliente === undefined) {
                pedido.cliente = nextClienteId; 
                nextClienteId++; 
            }
        }
    
        // Verificar si el cliente ya existe en la UI
        const clienteExistenteUI = document.querySelector(`[data-cliente-id="${pedido.cliente}"]`);
        if (clienteExistenteUI) {
            console.log(`Cliente con ID ${pedido.cliente} ya existe en la UI`);
            return; 
        }
    
         if (listaClientesUL.children.length <= maxClientes) {
            const nuevoClienteLI = document.createElement('li');
            nuevoClienteLI.classList.add('cliente');
            nuevoClienteLI.dataset.clienteId = pedido.cliente;
    
    
            const clienteImg = document.createElement('img');
            if (pedido.esVIP) {
                clienteImg.src = clientesEspecialesImages[Math.floor(Math.random() * clientesEspecialesImages.length)];
            } else {
                clienteImg.src = clienteImages[Math.floor(Math.random() * clienteImages.length)];
            }
            clienteImg.alt = `cliente ${pedido.cliente}`;
    
    
            const clienteInfoDiv = document.createElement('div');
            clienteInfoDiv.classList.add('cliente-info');
    
            const nombreCliente = document.createElement('p');
            nombreCliente.classList.add('cliente-nombre')
            nombreCliente.textContent = pedido.nombreCliente;
    
            const tipoCliente = document.createElement('p');
            tipoCliente.classList.add('cliente-tipo');
            tipoCliente.textContent = `Tipo: ${pedido.esVIP ? 'VIP' : 'Normal'}`;
    
            const pacienciaDiv = document.createElement('div');
            pacienciaDiv.classList.add('cliente-paciencia');
            const pacienciaTexto = document.createElement('span');
            pacienciaTexto.classList.add('paciencia-texto');
            pacienciaTexto.textContent = `Paciencia: ${pedido.patienceRate}`;
            pacienciaDiv.appendChild(pacienciaTexto);
    
    
            const barraDeEspera = document.createElement('div');
            barraDeEspera.classList.add('barra-de-espera');
            const waitingBarFill = document.createElement('div');
            waitingBarFill.classList.add('relleno-barra-de-espera');
            barraDeEspera.appendChild(waitingBarFill);
            pacienciaDiv.appendChild(barraDeEspera);
    
            const molestiaCliente = document.createElement('p');
            molestiaCliente.classList.add('cliente-molestia');
            molestiaCliente.textContent = `Molesto: ${pedido.upset ? 'Sí' : 'No'}`;
    
            const tomarPedidoButton = document.createElement('button');
            tomarPedidoButton.classList.add('boton-pedido');
            tomarPedidoButton.type = 'button';
            tomarPedidoButton.textContent = 'tomar pedido';
            tomarPedidoButton.addEventListener('click', () => tomarPedido(pedido.cliente));
    
    
            clienteInfoDiv.appendChild(nombreCliente);
            clienteInfoDiv.appendChild(tipoCliente);
            clienteInfoDiv.appendChild(pacienciaDiv);
            clienteInfoDiv.appendChild(molestiaCliente);
    
    
            nuevoClienteLI.appendChild(clienteInfoDiv);
            nuevoClienteLI.appendChild(clienteImg);
            nuevoClienteLI.appendChild(barraDeEspera);
    
            nuevoClienteLI.appendChild(tomarPedidoButton);
    
            listaClientesUL.appendChild(nuevoClienteLI);
    
            clientesEnEspera.push(pedido);
            if(areperaID === null) {
                pedido.intervaloEspera = setInterval(() => actualizarBarraEspera(pedido.cliente), 100);
            }
        }
        mostrarSiColaEstaVacia()
    }

    function actualizarBarraEsperaConServidor(eventData) {
        const clienteId = eventData.id;
        const clienteLi = document.querySelector(`[data-cliente-id=\"${clienteId}\"]`);
        const porcentajeRestante = eventData.patience;
        const nivelPaciencia = eventData.level;

        if (!clienteLi) {
            console.error(`Elemento del cliente con ID ${clienteId} no encontrado en la UI.`);
            return;
        }

        //primero hay que comprobar si existe la id
        const rellenoBarra = clienteLi.querySelector('.relleno-barra-de-espera');
        const pacienciaTexto = clienteLi.querySelector('.paciencia-texto');

        rellenoBarra.style.width = `${porcentajeRestante}%`;
        if(porcentajeRestante === 0) {
            rellenoBarra.style.width = '1px';
        }

        // Recomendacion de cambiar los colores segun nivel
        if (pacienciaTexto) {
            pacienciaTexto.textContent = `Paciencia: ${nivelPaciencia}`;
            if (nivelPaciencia === 1) {
                pacienciaTexto.style.color = '#4caf50'; 
                rellenoBarra.style.backgroundColor = '#4caf50';
            } else if (nivelPaciencia === 2) {
                pacienciaTexto.style.color = '#8bc34a'; 
                rellenoBarra.style.backgroundColor = '#8bc34a';
            } else if (nivelPaciencia === 3) {
                pacienciaTexto.style.color = '#ffeb3b'; 
                rellenoBarra.style.backgroundColor = '#ffeb3b';
            } else if (nivelPaciencia === 4) {
                pacienciaTexto.style.color = '#ff9800'; 
                rellenoBarra.style.backgroundColor = '#ff9800';
            } else {
                pacienciaTexto.style.color = '#f44336'; 
                rellenoBarra.style.backgroundColor = '#f44336';
            }
        }
        mostrarSiColaEstaVacia();
    }

    function clienteSeVaConServidor(clienteId) {
        const pedido = clientesEnEspera.find(p => p.cliente === clienteId);
        const clienteLi = document.querySelector(`[data-cliente-id=\"${clienteId}\"]`);
        
        clearInterval(pedido.intervaloEspera);
        clientesEnEspera = clientesEnEspera.filter(p => p.cliente !== clienteId);
        clienteLi.parentNode.removeChild(clienteLi);
        setFamaPorcentaje(fama - 10);
        estadisticas.clientesNoAtendidos++; // Incrementa el contador de clientes no atendidos
        actualizarEstadisticasUI(); // Llama a la función para refrescar la UI de estadísticas
        mostrarNotificacion('Un cliente se canso', 'error');

        if(pedidoActual && pedidoActual.cliente === clienteId) {
            pedidoActual = null;

            const intercomunicador = document.querySelector('#intercomunicador');
            intercomunicador.classList.remove('pedido-activo');
            intercomunicador.querySelector('p').innerHTML = 'instrucciones de relleno';
            intercomunicador.querySelector('.arepa-pedido-img').style.display = 'none';

            const orderPreview = document.getElementById('order-preview');
            orderPreview.querySelector('img').style.display = 'none';
            orderPreview.querySelector('p').innerHTML = '';

        }
    }

    function clienteSeMolestaConServidor(clienteId) {
        const clienteLi = document.querySelector(`[data-cliente-id=\"${clienteId}\"]`);
        const pedido = clientesEnEspera.find(p => p.cliente === clienteId);
        const molestiaCliente = clienteLi.querySelector('.cliente-molestia');

        molestiaCliente.textContent = 'Molesto: Sí';
        molestiaCliente.style.color = '#f44336';
        clienteLi.classList.add('molesto');

        pedido.upset = true;
    }

    function actualizarBarraEspera(clienteId) {
        const clienteLi = document.querySelector(`[data-cliente-id=\"${clienteId}\"]`);
        const rellenoBarra = clienteLi.querySelector('.relleno-barra-de-espera');
        const pedido = clientesEnEspera.find(p => p.cliente === clienteId);
        const pacienciaTexto = clienteLi.querySelector('.paciencia-texto');
        const molestiaCliente = clienteLi.querySelector('.cliente-molestia');

        const tiempoTranscurrido = Date.now() - pedido.tiempoLlegada;
        const porcentajeRestante = Math.max(0, 100 - (tiempoTranscurrido / pedido.tiempoEsperaMaximo) * 100);

        rellenoBarra.style.width = `${porcentajeRestante}%`;

        if (pacienciaTexto) {
            pacienciaTexto.textContent = `Paciencia: ${porcentajeRestante.toFixed(0)}%`;
            if (porcentajeRestante > 75) {
                pacienciaTexto.style.color = '#4caf50';
            }
            else if (porcentajeRestante > 40) {
                pacienciaTexto.style.color = '#ff9800';
            }
            else {
                pacienciaTexto.style.color = '#f44336';
            }
        }

        if (molestiaCliente) {
            const estaMolesto = porcentajeRestante <= 20;
            molestiaCliente.textContent = `Molesto: ${estaMolesto ? 'Sí' : 'No'}`;
            if (estaMolesto) {
                molestiaCliente.style.color = '#f44336';
                clienteLi.classList.add('molesto');
            } else {
                molestiaCliente.style.color = '#666';
                clienteLi.classList.remove('molesto');
            }

            pedido.upset = estaMolesto;
        }
    

        if(porcentajeRestante <= 50) {
            rellenoBarra.style.backgroundColor = '#ff9800';
        }

        if(porcentajeRestante <= 20) {
            rellenoBarra.style.backgroundColor = '#f44336';
        }

        if(porcentajeRestante === 0) {
            clearInterval(pedido.intervaloEspera);
            clientesEnEspera = clientesEnEspera.filter(p => p.cliente !== clienteId);
            clienteLi.parentNode.removeChild(clienteLi);
            setFamaPorcentaje(fama - 10);
            mostrarNotificacion('Un cliente se canso', 'error');

            if(pedidoActual && pedidoActual.cliente === clienteId) {
                pedidoActual = null;

                const intercomunicador = document.querySelector('#intercomunicador');
                intercomunicador.classList.remove('pedido-activo');
                intercomunicador.querySelector('p').innerHTML = 'instrucciones de relleno';
                intercomunicador.querySelector('.arepa-pedido-img').style.display = 'none';

                const orderPreview = document.getElementById('order-preview');
                orderPreview.querySelector('img').style.display = 'none';
                orderPreview.querySelector('p').innerHTML = '';

            }
        }
        mostrarSiColaEstaVacia()
    }

    function mostrarSiColaEstaVacia() {
        const clientesVisibles = listaClientesUL.querySelectorAll('.cliente');
        if(clientesVisibles.length === 0) {
            mensajeColaVacia.style.display = 'block';
        } else {
            mensajeColaVacia.style.display = 'none';
        }
    }

    async function tomarPedido(clienteId) {
        const pedido = clientesEnEspera.find(p => p.cliente === clienteId);
        if (pedido && !pedidoActual) {

            // Peticion fetch 1 del taller
            if (areperaID != null) {
                try {
                    const response = await fetch(`${SERVER_URL}/attend`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({restaurantId: areperaID, customerId: clienteId})
                    }).catch(console.error);

                    if (response.status === 200) {
                        const result = await response.text();
                        if (result === "OK") {
                            console.log("cliente atendido");
                        } else {
                            mostrarNotificacion('Error en la respuesta OK del servidor.', 'error');
                            console.error("Respuesta 200 inesperada:", result);
                        }
                    } else if (response.status === 400) {
                        const textoError = await response.text();
                        mostrarNotificacion(`Error 400: ${textoError || 'No se pudo atender al cliente.'}`, 'error');
                        console.error("Error 400:", textoError);
                        return;
                    } else if (response.status === 404) {
                        mostrarNotificacion('Error 404: Cliente o arepera no encontrados.', 'error');
                        return;
                    } else {
                        mostrarNotificacion('Error desconocido');
                        console.error("Error desconocido:", response.status);
                        return;
                    }
                } catch (error) {
                    console.error('Error en la peticion /attend', error);
                    mostrarNotificacion('Error en la peticion /attend');
                }

                
            }
            
            pedidoActual = pedido;
            mostrarPedidoEnIntercomunicador(pedido);
            setFamaPorcentaje(fama + 2); // pendiente a cambiar
            pedido.tiempoEsperaMaximo += 10000; // Animaciones
            const botonPedido = document.querySelector(`[data-cliente-id="${clienteId}"] .boton-pedido`);
            const orderPreview = document.getElementById('order-preview');
            if (orderPreview) {
                const orderImg = orderPreview.querySelector('img');
                const orderInstructions = orderPreview.querySelector('p');
                orderImg.style.display = 'block';
                orderInstructions.style.display = 'block';
                botonDespachar.style.display = 'block';
            }
            if (botonPedido) {
                botonPedido.classList.add('pedido-tomado');
                setTimeout(() => botonPedido.classList.remove('pedido-tomado'), 1000);
            }
            const intercomunicador = document.querySelector('#intercomunicador');
            if (intercomunicador) {
                intercomunicador.classList.add('pedido-activo');
            }
            const mensaje = pedido.esCombinacionPopular ? `¡Pedido tomado! ${pedido.nombre} - ${pedido.masa}` : `¡Pedido personalizado tomado! ${pedido.masa} con ${pedido.ingredientes.length} ingredientes`;
            const orderPreviewImg = document.querySelector('#order-preview img');
            const orderPreviewInstructions = document.querySelector('#order-preview p');
            if (orderPreviewImg) {
                if (pedido.esCombinacionPopular && imagenesCombinacionesPopulares[pedido.nombre]) {
                    orderPreviewImg.src = imagenesCombinacionesPopulares[pedido.nombre];
                } else {
                        let masaKey = pedido.masa === 'Harina pan' ? 'Arepa de Harina pan' : 'Arepa de Harina integral';
                orderPreviewImg.src = imagenesInventario[masaKey] || '/images/arepaObjetivo.png';
                }
                orderPreviewImg.style.display = 'block';
            }
            if (orderPreviewInstructions) {
                const instruccionesPreview = [
                    `<strong> Pedido: </strong>` +
                    ` <br>${pedido.nombre}\n` +
                    `<br><strong> Masa: </strong>` +
                    ` <br>${pedido.masa}\n` +
                    `<br><strong> Ingredientes: </strong>` +
                    `<br> -${pedido.ingredientes.join('<br> -')}\n`
                ];
                orderPreviewInstructions.innerHTML = instruccionesPreview;
            }
            const orderMessage = document.getElementById('order-message');
            if (orderMessage) {
                orderMessage.style.display = 'block';
            }
            mostrarNotificacion(mensaje, 'exito');


            

        } else if (pedidoActual) {
            mostrarNotificacion('Ya tienes un pedido en progreso. Termina el actual primero.', 'error');
        } else {
            mostrarNotificacion('No se encontró el pedido del cliente', 'error');
        }
    }

    
    function mostrarPedidoEnIntercomunicador(pedido) {
        const intercomunicador = document.querySelector('#intercomunicador p');
        if (intercomunicador) {
            const instrucciones = [
                `<strong>${pedido.nombre}</strong>`,
                '',
                `<strong>Tipo de masa:</strong> ${pedido.masa}`,
                `<strong>Ingredientes:</strong><br>${pedido.ingredientes.join(', ')}`,
                '',
                '<strong>Flujo de trabajo:</strong><br>',
                '1. Crear masa con ' + pedido.masa,
                '2. Amasar la masa',
                '3. Cocinar en hornilla',
                '4. Seleccionar arepa cocinada del inventario',
                '5. Añadir ingredientes en orden',
                '6. Terminar arepa'
            ];
            intercomunicador.innerHTML = instrucciones.join('<br>');
        }
        const intercomunicadorImg = document.querySelector('#intercomunicador .arepa-pedido-img');
        if (intercomunicadorImg) {
            if (pedido.esCombinacionPopular && imagenesCombinacionesPopulares[pedido.nombre]) {
                intercomunicadorImg.src = imagenesCombinacionesPopulares[pedido.nombre];
            } else {
                let masaKey = pedido.masa === 'Harina pan' ? 'Arepa de Harina pan' : 'Arepa de Harina integral';
                intercomunicadorImg.src = imagenesInventario[masaKey] || 'images/arepaObjetivo.png';
            }
            intercomunicadorImg.style.display = 'block';
        }
    }

    





    // ===== SISTEMA DE CARRITO =====




    
    function agregarAlCarrito(nombreIngrediente) {
        const ingrediente = carrito.find(item => item.nombre === nombreIngrediente);
        
        if (ingrediente) {
            ingrediente.cantidad++;
        } else {
            carrito.push({
                nombre: nombreIngrediente,
                precio: ingredientesTienda[nombreIngrediente].precio,
                imagen: ingredientesTienda[nombreIngrediente].imagen,
                cantidad: 1
            });
        }
        
        actualizarCarritoUI();
        
        // Animaciones
        const carritoCount = document.querySelector('.carrito-count');
        if (carritoCount) {
            carritoCount.classList.add('actualizado');
            setTimeout(() => carritoCount.classList.remove('actualizado'), 500);
        }
        
        const carritoIcon = document.querySelector('.carrito-icon');
        if (carritoIcon) {
            carritoIcon.classList.add('actualizado');
            setTimeout(() => carritoIcon.classList.remove('actualizado'), 500);
        }
        
        mostrarNotificacion(`${nombreIngrediente} añadido al carrito`, 'exito');
    }

    function actualizarCarritoUI() {
        const carritoItems = document.querySelector('.carrito-items');
        const carritoCount = document.querySelector('.carrito-count');
        const totalPrice = document.querySelector('.total-price');
        
        if (!carritoItems || !carritoCount || !totalPrice) return;
        
        const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);
        carritoCount.textContent = totalItems;
        
        // Se crea manualmente un item en la lista cuando se añade al carrito, se usa el innerhtml para hacer mas facil la estructura y no tener que agregar manualmente cada parte del codigo ya que siempre es igual
        carritoItems.innerHTML = '';
        carrito.forEach(item => {
            const li = document.createElement('li');
            li.className = 'carrito-item';
            li.innerHTML = `
                <img src="${item.imagen}" alt="${item.nombre}" class="carrito-item-img">
                <div class="carrito-item-details">
                    <h3>${item.nombre}</h3>
                    <p class="carrito-item-price">$${item.precio.toFixed(2)}</p>
                </div>
                <div class="carrito-item-quantity">
                    <button class="quantity-btn decrease" onclick="cambiarCantidad('${item.nombre}', -1)">-</button>
                    <span class="quantity">${item.cantidad}</span>
                    <button class="quantity-btn increase" onclick="cambiarCantidad('${item.nombre}', 1)">+</button>
                </div>
                <button class="remove-item" onclick="removerDelCarrito('${item.nombre}')">&times;</button>
            `;
            carritoItems.appendChild(li);
        });
        
        const total = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
        totalPrice.textContent = `$${total.toFixed(2)}`;
    }



    // ===== FUNCIONES DEL CARRITO =====



    window.cambiarCantidad = function(nombre, cambio) {
        const item = carrito.find(i => i.nombre === nombre);
        if (item) {
            item.cantidad += cambio;
            if (item.cantidad <= 0) {
                removerDelCarrito(nombre);
            } else {
                actualizarCarritoUI();
            }
        }
    };

    window.removerDelCarrito = function(nombre) {
        carrito = carrito.filter(item => item.nombre !== nombre);
        actualizarCarritoUI();
    };

    function comprarCarrito() {
        if (!mercadoSocket || mercadoSocket.readyState !== WebSocket.OPEN) {
            mostrarNotificacion('No hay conexión con el Mercal.', 'error');
            return;
        }

        if (carrito.length === 0) {
            mostrarNotificacion('El carrito está vacío.', 'error');
            return;
        }

        // Deshabilitar el botón de compra para evitar compras múltiples simultáneas
        const checkoutBtn = document.querySelector('.checkout-btn');
        if (checkoutBtn) checkoutBtn.disabled = true;

        // Enviar una compra por cada ingrediente
        carrito.forEach(item => {
            mercadoSocket.send(JSON.stringify({
                action: "buy",
                item: item.nombre,
                quantity: item.cantidad
            }));
        });
        // El carrito se limpia solo si la compra es exitosa (en la respuesta)
    }

    function vaciarCarrito() {
        carrito = [];
        actualizarCarritoUI();
        mostrarNotificacion('Carrito vaciado', 'exito');
    }




    // ===== SISTEMA DE INVENTARIO =====




    
    function agregarAlInventario(nombreIngrediente, cantidad) {
        if (inventario.hasOwnProperty(nombreIngrediente)) {
            inventario[nombreIngrediente] += cantidad;
            actualizarInventarioUI();
        } else {
        }
    }

    function usarDelInventario(nombreIngrediente, cantidad = 1) {
        if (inventario.hasOwnProperty(nombreIngrediente) && inventario[nombreIngrediente] >= cantidad) {
            inventario[nombreIngrediente] -= cantidad;
            actualizarInventarioUI();
            return true;
        } else {
            return false;
        }
    }

    function obtenerCantidadInventario(nombreIngrediente) {
        return inventario[nombreIngrediente] || 0;
    }

    function actualizarArepasCocinadasDisponibles() {
        let arepasCocinadasSection = document.querySelector('#arepas-cocinadas-section');
        
        if (arepasCocinadasSection) {
            const arepaItems = arepasCocinadasSection.querySelectorAll('.arepa-cocinada-item');
            arepaItems.forEach(item => {
                const tipoArepa = item.dataset.tipo;
                const cantidad = obtenerCantidadInventario(tipoArepa);
                const cantidadElement = item.querySelector('.cantidad');
                const boton = item.querySelector('button');
                
                if (cantidadElement) {
                    cantidadElement.textContent = `cantidad: ${cantidad}`;
                }
                
                if (boton) {
                    if (cantidad > 0) {
                        boton.disabled = false;
                        boton.style.opacity = '1';
                        boton.style.cursor = 'pointer';
                        item.style.opacity = '1';
                        item.style.filter = 'none';
                    } else {
                        boton.disabled = true;
                        boton.style.opacity = '0.5';
                        boton.style.cursor = 'not-allowed';
                        item.style.opacity = '0.5';
                        item.style.filter = 'grayscale(100%)';
                    }
                }
            });
        }
    }

    function actualizarModalInventario() {
        const ingredientesBasicos = document.getElementById('ingredientes-basicos');
        if (ingredientesBasicos) {
            ingredientesBasicos.innerHTML = '';
            const ingredientesBasicosList = ['Harina pan', 'Harina integral', 'mayonesa', 'spicy', 'tomate', 'arroz', 'mantequilla', 'platano maduro'];
            ingredientesBasicosList.forEach(nombre => {
                const cantidad = obtenerCantidadInventario(nombre);
                if (cantidad > 0) {
                    const item = crearItemInventario(nombre, cantidad);
                    ingredientesBasicos.appendChild(item);
                }
            });
        }

        const ingredientesFreezer = document.getElementById('ingredientes-freezer');
        if (ingredientesFreezer) {
            ingredientesFreezer.innerHTML = '';
            const ingredientesFreezerList = ['jamon', 'queso amarillo', 'queso guayanés', 'queso blanco', 'pollo', 'carne mechada', 'aguacate', 'huevo revuelto', 'carne asada'];
            ingredientesFreezerList.forEach(nombre => {
                const cantidad = obtenerCantidadInventario(nombre);
                if (cantidad > 0) {
                    const item = crearItemInventario(nombre, cantidad);
                    ingredientesFreezer.appendChild(item);
                }
            });
        }

        const masasPreparadas = document.getElementById('masas-preparadas');
        if (masasPreparadas) {
            masasPreparadas.innerHTML = '';
            const masasList = ['Masa de Harina pan', 'Masa de Harina integral', 'Arepa de Harina pan', 'Arepa de Harina integral'];
            masasList.forEach(nombre => {
                const cantidad = obtenerCantidadInventario(nombre);
                if (cantidad > 0) {
                    const item = crearItemInventario(nombre, cantidad);
                    masasPreparadas.appendChild(item);
                }
            });
        }


    }

    function actualizarDisponibilidadMasas() {
        document.querySelectorAll('.masa').forEach(item => {
            const boton = item.querySelector('.select-masa');
            if (boton) {
                let nombreMasa = boton.textContent.trim();
                if (nombreMasa === 'Masa Integral') nombreMasa = 'Masa de Harina integral';
                let harinaNecesaria = '';
                if (nombreMasa === 'Masa de Harina pan') {
                    harinaNecesaria = 'Harina pan';
                } else if (nombreMasa === 'Masa de Harina integral') {
                    harinaNecesaria = 'Harina integral';
                }
                const cantidadHarina = obtenerCantidadInventario(harinaNecesaria);
                if (cantidadHarina > 0) {
                    boton.style.opacity = '1';
                    boton.disabled = false;
                    boton.style.cursor = 'pointer';
                    boton.title = `${harinaNecesaria}: ${cantidadHarina} disponible`;
                } else {
                    boton.style.opacity = '0.5';
                    boton.disabled = true;
                    boton.style.cursor = 'not-allowed';
                    boton.title = `Necesitas ${harinaNecesaria} para crear esta masa`;
                }
            }
        });
    }

    function actualizarInventarioUI() {
        const ingredientesRelleno = document.querySelectorAll('.ingrediente-a-añadir');
        
        ingredientesRelleno.forEach((item) => {
            const nombreElement = item.querySelector('p:first-child');
            const cantidadElement = item.querySelector('p:last-child');
            
            if (nombreElement && cantidadElement) {
                const nombreHTML = nombreElement.textContent.trim();
                const nombreInventario = obtenerNombreInventario(nombreHTML);
                const cantidad = obtenerCantidadInventario(nombreInventario);
                cantidadElement.textContent = `cantidad: ${cantidad % 1 === 0 ? cantidad : cantidad.toFixed(1)}`;
                
                // Cambiar color según disponibilidad
                if (cantidad > 0) {
                    item.style.opacity = '1';
                    item.style.filter = 'none';
                    const boton = item.querySelector('button');
                    if (boton) {
                        boton.disabled = false;
                        boton.style.cursor = 'pointer';
                    }
                } else {
                    item.style.opacity = '0.5';
                    item.style.filter = 'grayscale(100%)';
                    const boton = item.querySelector('button');
                    if (boton) {
                        boton.disabled = true;
                        boton.style.cursor = 'not-allowed';
                    }
                }
            }
        });
        
        actualizarDisponibilidadMasas();
        actualizarArepasCocinadasDisponibles();
        actualizarModalInventario();
    }

    function crearItemInventario(nombre, cantidad) {
        // Se crean y se añaden los items en el inventario con innerHTML por comodidad
        const item = document.createElement('div');
        item.className = `inventario-item ${cantidad === 0 ? 'sin-stock' : ''}`;
        
        const imagen = imagenesInventario[nombre] || 'images/default.png';
        
        item.innerHTML = `
            <img src="${imagen}" alt="${nombre}" onerror="this.src='images/default.png'">
            <div class="inventario-item-info">
                <h4>${nombre}</h4>
                <p>${cantidad % 1 === 0 ? cantidad : cantidad.toFixed(1)} unidades</p>
            </div>
        `;
        
        return item;
    }

    function actualizarTextoMasa() {
        const textoMasa = document.querySelector('#arepa-section .arepa p');
        if (textoMasa) {
            if (masaActual) {
                if (masaActual.amasada) {
                    textoMasa.textContent = `${masaActual.nombreCorto} amasada (lista para guardar)`;
                } else {
                    textoMasa.textContent = `${masaActual.nombreCorto} creada con ${masaActual.harinaUsada} (necesita amasar)`;
                }
            } else {
                textoMasa.textContent = 'Selecciona una masa del freezer para comenzar';
            }
        }
    }

    document.querySelectorAll('input[name="selected-station"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.id === 'masa-checkbox') {
                setTimeout(() => {
                    actualizarDisponibilidadMasas();
                    actualizarTextoMasa();
                }, 100);
            }
            if (e.target.id === 'filling-checkbox') {
                setTimeout(() => {
                    actualizarInventarioUI();
                }, 100);
            }
        });
    });

    





    // ===== SISTEMA DE MASA =====






    function seleccionarMasa(tipoMasa) {
        let tipoMasaLimpio = tipoMasa.trim();
        if (tipoMasaLimpio === 'Masa Integral') tipoMasaLimpio = 'Masa de Harina integral';
        const tipoMasaInterno = mapeoBotonMasa[tipoMasaLimpio];
        if (!tipoMasaInterno) {
            mostrarNotificacion('Tipo de masa no válido', 'error');
            return;
        }

        if (masaActual && !masaActual.amasada) {
            masaActual = null;
        }

        let harinaNecesaria = '';
        if (tipoMasaInterno === 'Masa de Harina pan') harinaNecesaria = 'Harina pan';
        else if (tipoMasaInterno === 'Masa de Harina integral') harinaNecesaria = 'Harina integral';
        else {
            mostrarNotificacion('Tipo de masa no válido', 'error');
            return;
        }

        const cantidadHarina = obtenerCantidadInventario(harinaNecesaria);
        if (cantidadHarina <= 0) {
            mostrarNotificacion(`No tienes ${harinaNecesaria} en el inventario`, 'error');
            return;
        }

        if (usarDelInventario(harinaNecesaria, 1/3)) {
            masaActual = {
                tipo: tipoMasaInterno,
                imagen: tiposMasa[tipoMasaInterno] ? tiposMasa[tipoMasaInterno].imagen : 'images/masa-integral.PNG',
                tiempoCoccion: tiposMasa[tipoMasaInterno] ? tiposMasa[tipoMasaInterno].tiempoCoccion : 30000,
                nombreCorto: harinaNecesaria,
                harinaUsada: harinaNecesaria,
                amasada: false
            };
            actualizarUI();
            actualizarInventarioUI();
            mostrarNotificacion(`${masaActual.nombreCorto} creada con ${harinaNecesaria}`, 'exito');
        } else {
            mostrarNotificacion(`Error al usar ${harinaNecesaria} del inventario`, 'error');
        }
    }

    function amasarMasa() {
        if (masaActual && !masaActual.amasada) {
            const arepaSection = document.querySelector('#arepa-section .arepa');
            if (arepaSection) {
                const botonAmasar = arepaSection.querySelector('button');
                if (botonAmasar && botonAmasar.textContent === 'amasar') {
                    botonAmasar.textContent = 'Amasando...';
                    botonAmasar.disabled = true;
                    botonAmasar.style.background = '#ff9800';
                    botonAmasar.style.color = 'white';
                }
                arepaSection.classList.add('amazando');
                setTimeout(() => {
                    masaActual.amasada = true;
                    actualizarUI();
                    arepaSection.classList.remove('amazando');
                    arepaSection.classList.add('masa-amasada');
                    if (botonAmasar) {
                        botonAmasar.textContent = '¡Amasada!';
                        botonAmasar.style.background = '#4caf50';
                        botonAmasar.style.color = 'white';
                    }
                    setTimeout(() => arepaSection.classList.remove('masa-amasada'), 2000);
                    mostrarNotificacion('¡Masa amasada exitosamente!', 'exito');
                }, 2000);
                mostrarNotificacion('Amasando masa...', 'exito');
            }
        } else if (masaActual && masaActual.amasada) {
            mostrarNotificacion('La masa ya está amasada', 'error');
        } else {
            mostrarNotificacion('Primero debes seleccionar una masa', 'error');
        }
    }

    function guardarMasa() {
        if (masaActual && masaActual.amasada) {
            let nombreInventario = '';
            if (masaActual.tipo === 'Masa de Harina pan') nombreInventario = 'Masa de Harina pan';
            else if (masaActual.tipo === 'Masa de Harina integral') nombreInventario = 'Masa de Harina integral';
            else {
                mostrarNotificacion('Tipo de masa no válido al guardar', 'error');
                return;
            }
            agregarAlInventario(nombreInventario, 1);

            const plato = document.querySelector('#cocina-station #fuego-screen #mesa-cocina #arepa-cocina');
            plato.src = 'images/arepa-amasada.PNG';

            masaActual = null;
            actualizarUI();
            actualizarInventarioUI();
            mostrarNotificacion('Masa amasada guardada en el freezer', 'exito');

            // RESET VISUAL Y DE BOTONES 

            const arepaSection = document.querySelector('#arepa-section .arepa');
            if (arepaSection) {
                const botonAmasar = arepaSection.querySelector('button');
                if (botonAmasar) {
                    botonAmasar.textContent = 'amasar';
                    botonAmasar.style.background = '';
                    botonAmasar.style.color = '';
                    botonAmasar.disabled = false;
                }
                const imagenMasa = arepaSection.querySelector('img');
                if (imagenMasa.src != 'images/bowlVacio.png') {
                    imagenMasa.src = 'images/bowlVacio.png';
                }
                const textoMasa = arepaSection.querySelector('p');
                if (textoMasa) {
                    textoMasa.textContent = 'Selecciona una masa del freezer para comenzar';
                }
            }
            document.querySelectorAll('.select-masa').forEach(btn => {
                btn.classList.remove('masa-seleccionada');
                btn.style.background = '';
                btn.style.color = '';
            });
        } else if (!masaActual) {
            mostrarNotificacion('No hay masa seleccionada', 'error');
        } else {
            mostrarNotificacion('Primero debes amasar la masa', 'error');
        }
    }






    // ===== SISTEMA DE COCINA =====






    
    function colocarMasaEnHornilla(hornillaId) {
        const masasDisponibles = [];
        if (obtenerCantidadInventario('Masa de Harina pan') > 0) {
            masasDisponibles.push({
                nombre: 'Masa de Harina pan',
                tipo: 'Masa de Harina pan',
                imagen: tiposMasa['Masa de Harina pan'].imagen,
                tiempoCoccion: tiposMasa['Masa de Harina pan'].tiempoCoccion,
                nombreCorto: tiposMasa['Masa de Harina pan'].nombreCorto
            });
        }
        if (obtenerCantidadInventario('Masa de Harina integral') > 0) {
            masasDisponibles.push({
                nombre: 'Masa de Harina integral',
                tipo: 'Masa de Harina integral',
                imagen: tiposMasa['Masa de Harina integral'].imagen,
                tiempoCoccion: tiposMasa['Masa de Harina integral'].tiempoCoccion,
                nombreCorto: tiposMasa['Masa de Harina integral'].nombreCorto
            });
        }
        
        if (masasDisponibles.length === 0) {
            mostrarNotificacion('No tienes masa amasada en el inventario', 'error');
            return;
        }
        
        const masaSeleccionada = masasDisponibles[0];
        
        const hornilla = document.querySelector(`.hornilla-item:nth-child(${hornillaId})`);
        if (hornilla && !hornilla.dataset.ocupada) {
            if (usarDelInventario(masaSeleccionada.nombre, 1)) {
                hornilla.dataset.ocupada = 'true';
                hornilla.dataset.tiempoInicio = Date.now();
                hornilla.dataset.tiempoCoccion = masaSeleccionada.tiempoCoccion;
                hornilla.dataset.tipoMasa = masaSeleccionada.tipo;
                
                // Animación de hornilla ocupada
                hornilla.classList.add('ocupada');

                const imagenHornilla = hornilla.querySelector('img');
                imagenHornilla.src = 'images/hornillaConArepa.png';

                const plato = document.querySelector('#cocina-station #fuego-screen #mesa-cocina #arepa-cocina');
                if (obtenerCantidadInventario('Masa de Harina pan') <= 0 & obtenerCantidadInventario('Masa de Harina integral') <= 0) {
                    plato.src = 'images/platoVacio.png';
                }
                
                const botonColocar = hornilla.querySelector('button');
                if (botonColocar) {
                    botonColocar.textContent = 'cocinando...';
                    botonColocar.disabled = true;
                }

                const barraTiempo = hornilla.querySelector('p');
                if (barraTiempo) {
                    barraTiempo.textContent = '0%';
                }

                // Iniciar temporizador
                const tiempoTotal = masaSeleccionada.tiempoCoccion;
                const temporizador = setInterval(() => {
                    const tiempoTranscurrido = Date.now() - parseInt(hornilla.dataset.tiempoInicio);
                    const tiempoRestante = parseInt(hornilla.dataset.tiempoCoccion) - tiempoTranscurrido;
                    let porcentaje = Math.min(100, Math.floor((tiempoTranscurrido / tiempoTotal) * 100));
                    if (barraTiempo) {
                        barraTiempo.textContent = `${porcentaje}%`;
                    }
                    if (porcentaje >= 50 & imagenHornilla.src != 'images/hornillaConArepaMedioCocinada.png') {
                        imagenHornilla.src = 'images/hornillaConArepaMedioCocinada.png';
                    }
                    if (tiempoRestante <= 0) {
                        imagenHornilla.src = 'images/hornillaConArepaCocinada.png';
                        hornilla.dataset.cocinada = 'true';
                        clearInterval(temporizador);
                        if (barraTiempo) {
                            barraTiempo.textContent = '¡Lista!';
                        }
                        hornilla.classList.remove('ocupada');
                        hornilla.classList.add('lista');
                        if (botonColocar) {
                            botonColocar.textContent = '¡Lista!';
                            botonColocar.style.background = '#4caf50';
                        }
                        mostrarNotificacion(`¡Arepa ${masaSeleccionada.nombreCorto} en hornilla ${hornillaId} está lista!`, 'exito');
                    }
                }, 500);
                actualizarInventarioUI();
                mostrarNotificacion(`${masaSeleccionada.nombreCorto} colocada en hornilla ${hornillaId}`, 'exito');
            } else {
                mostrarNotificacion('Error al usar masa del inventario', 'error');
            }
        } else if (hornilla && hornilla.dataset.ocupada) {
            mostrarNotificacion('Esta hornilla ya está ocupada', 'error');
        } else {
            mostrarNotificacion('Hornilla no válida', 'error');
        }
    }

    function sacarMasaDeHornilla(hornillaId) {
        const hornilla = document.querySelector(`.hornilla-item:nth-child(${hornillaId})`);
        if (hornilla && hornilla.dataset.cocinada === 'true') {
            const tipoMasa = hornilla.dataset.tipoMasa;
            let nombreCorto = 'Harina pan';
            let nombreInventario = 'Arepa de Harina pan';
            
            if (tipoMasa === 'Masa de Harina integral') {
                nombreCorto = 'Harina integral';
                nombreInventario = 'Arepa de Harina integral';
            }
            
            agregarAlInventario(nombreInventario, 1);
            

            delete hornilla.dataset.ocupada;
            delete hornilla.dataset.cocinada;
            delete hornilla.dataset.tiempoInicio;
            delete hornilla.dataset.tiempoCoccion;
            delete hornilla.dataset.tipoMasa;
            
            hornilla.classList.remove('ocupada', 'lista');

            const imagenHornilla = hornilla.querySelector('img');
            imagenHornilla.src = 'images/hornilla.png'
            
            const botonColocar = hornilla.querySelector('button');
            if (botonColocar) {
                botonColocar.textContent = 'colocar masa';
                botonColocar.disabled = false;
                botonColocar.style.background = '';
            }

            const barraTiempo = hornilla.querySelector('p');
            if (barraTiempo) {
                barraTiempo.textContent = 'barra de tiempo';
                barraTiempo.style.background = '';
            }
            
            actualizarInventarioUI();
            mostrarNotificacion(`${nombreCorto} cocinada y añadida al inventario`, 'exito');
        } else {
            mostrarNotificacion('La arepa aún no está lista', 'error');
        }
    }





    // ===== SISTEMA DE RELLENO =====





    
    function seleccionarArepaCocinada(tipoArepa) {
        
        let nombreInventario = '';
        let nombreCorto = '';
        
        if (tipoArepa === 'Arepa de Harina pan') {
            nombreInventario = 'Arepa de Harina pan';
            nombreCorto = 'Harina pan';
        } else if (tipoArepa === 'Arepa de Harina integral') {
            nombreInventario = 'Arepa de Harina integral';
            nombreCorto = 'Harina integral';
        }
        
        const cantidadArepa = obtenerCantidadInventario(nombreInventario);
        
        if (cantidadArepa <= 0) {
            mostrarNotificacion(`No tienes ${nombreInventario} en el inventario`, 'error');
            return;
        }
        
        if (usarDelInventario(nombreInventario, 1)) {
            arepaEnCoccion = {
                tipo: 'cocinada',
                imagen: 'images/arepaCocinada.png',
                masaTipo: tipoArepa,
                masaNombre: nombreCorto
            };
            
            actualizarUI();
            actualizarInventarioUI();
            
            mostrarNotificacion(`${nombreCorto} cocinada seleccionada para rellenar`, 'exito');
        } else {
            mostrarNotificacion(`Error al usar ${nombreInventario} del inventario`, 'error');
        }
    }

    function agregarIngredienteARelleno(ingrediente) {
        if (!arepaEnCoccion) {
            mostrarNotificacion('Primero debes seleccionar una arepa cocinada del inventario', 'error');
            return;
        }
        
        if (usarDelInventario(ingrediente, 1)) {
            if (!arepaEnPreparacion) {
                arepaEnPreparacion = {
                    ingredientes: [],
                    imagen: 'images/arepaCocinada.png',
                    masaTipo: arepaEnCoccion.masaTipo,
                    masaNombre: arepaEnCoccion.masaNombre
                };
            }
            
            arepaEnPreparacion.ingredientes.push(ingrediente);
            actualizarUI();
            actualizarInventarioUI();
            
            const ingredientesItems = document.querySelectorAll('.ingrediente-a-añadir');
            let ingredienteItem = null;
            ingredientesItems.forEach(item => {
                const nombre = item.querySelector('p').textContent;
                if (nombre === ingrediente) {
                    ingredienteItem = item;
                }
            });
            
            if (ingredienteItem) {
                ingredienteItem.classList.add('ingrediente-añadido');
                setTimeout(() => ingredienteItem.classList.remove('ingrediente-añadido'), 500);
            }
            
            mostrarNotificacion(`${ingrediente} añadido a la arepa`, 'exito');
        } else {
            mostrarNotificacion(`No tienes ${ingrediente} en el inventario`, 'error');
        }
    }

    function reOrdenarPedido(ingredientes) {
        const porcionesObjeto = {};
        ingredientes.forEach(ingrediente => {
            porcionesObjeto[ingrediente] = (porcionesObjeto[ingrediente] || 0) + 1;
        })
    }

    async function terminarArepa() {
        let ingredientesADespachar = null;
        let preparacionADespachar = null;
        const clienteDespacharId = pedidoActual.cliente;
        if (arepaEnPreparacion && arepaEnPreparacion.ingredientes.length > 0) {
            let registroExito = false;
            let mensajeRegistro = '';
            let famaCambio = 0;
            let pago = 0;
            let esEspecial = pedidoActual ? pedidoActual.esEspecial : false;
            let multiplicadorEspecial = esEspecial ? 2 : 1;
            if (pedidoActual && verificarPedidoCompletado(arepaEnPreparacion, pedidoActual)) {
                famaCambio = 10 * multiplicadorEspecial;
                setFamaPorcentaje(fama + famaCambio);
                setSaldo(saldo + 15);
                pago = 15;
                registroExito = true;

                // Actualizar estadísticas
                estadisticas.pedidosCompletados++;
                estadisticas.totalGanado += 15;
                estadisticas.totalFamaGanada += famaCambio;
                if (pedidoActual.esCombinacionPopular) {
                    estadisticas.combinacionesPopularesCompletadas++;
                } else {
                    estadisticas.pedidosPersonalizadosCompletados++;
                }

                generarPostPorPedidoCompletado(pedidoActual);

                // Animación de fama y saldo
                const famaBarra = document.querySelector('.fama-barra-inner');
                if (famaBarra) {
                    famaBarra.classList.add('cambio');
                    setTimeout(() => famaBarra.classList.remove('cambio'), 600);
                }
                const saldoMonto = document.getElementById('saldo-monto');
                if (saldoMonto) {
                    saldoMonto.classList.add('cambio');
                    setTimeout(() => saldoMonto.classList.remove('cambio'), 600);
                }

                // Animación de arepa completada
                const mesaPreparacion = document.querySelector('#mesa-de-preparacion');
                if (mesaPreparacion) {
                    mesaPreparacion.classList.add('arepa-completada');
                    setTimeout(() => mesaPreparacion.classList.remove('arepa-completada'), 800);
                }
                mensajeRegistro = pedidoActual.esCombinacionPopular 
                    ? `¡${pedidoActual.nombre} completada exitosamente! +10 fama, +$15` 
                    : `¡Arepa personalizada completada exitosamente! +10 fama, +$15`;
                mostrarNotificacion(mensajeRegistro, 'exito');
            } else {
                famaCambio = -5 * multiplicadorEspecial;
                setFamaPorcentaje(fama - famaCambio);
                pago = 0;
                registroExito = false;
                estadisticas.pedidosFallidos++;
                estadisticas.totalFamaGanada -= famaCambio;

                // Animación de fama
                const famaBarra = document.querySelector('.fama-barra-inner');
                if (famaBarra) {
                    famaBarra.classList.add('cambio');
                    setTimeout(() => famaBarra.classList.remove('cambio'), 600);
                }
                let mensajeError = 'Pedido incorrecto. -5 fama';
                if (pedidoActual) {
                    if (arepaEnPreparacion.masaNombre !== pedidoActual.masa) {
                        mensajeError = `Tipo de masa incorrecto. Pedido: ${pedidoActual.masa}, Tu arepa: ${arepaEnPreparacion.masaNombre}`;
                    } else if (arepaEnPreparacion.ingredientes.length !== pedidoActual.ingredientes.length) {
                        mensajeError = `Cantidad de ingredientes incorrecta. Pedido: ${pedidoActual.ingredientes.length}, Tu arepa: ${arepaEnPreparacion.ingredientes.length}`;
                    } else {
                        const ingredientesFaltantes = pedidoActual.ingredientes.filter(ing => 
                            !arepaEnPreparacion.ingredientes.includes(ing)
                        );
                        if (ingredientesFaltantes.length > 0) {
                            mensajeError = `Faltan ingredientes: ${ingredientesFaltantes.join(', ')}`;
                        }
                    }
                }
                mensajeRegistro = mensajeError + ' El cliente se fue sin pagar.';
                mostrarNotificacion(mensajeError, 'error');
            }
            agregarRegistroPedido({
                cliente: pedidoActual ? pedidoActual.cliente : null,
                nombre: pedidoActual ? pedidoActual.nombre : 'Sin pedido',
                masa: arepaEnPreparacion.masaNombre,
                ingredientes: [...arepaEnPreparacion.ingredientes],
                exito: registroExito,
                fama: famaCambio,
                pago: pago,
                mensaje: mensajeRegistro
            });

            ingredientesADespachar = reOrdenarPedido(arepaEnPreparacion.ingredientes);

            if(arepaEnPreparacion.masaNombre === 'Harina Integral') {
                preparacionADespachar = 'asada';
            } else {
                preparacionADespachar = 'frita';
            }

            // Limpiar
            arepaEnPreparacion = null;
            arepaEnCoccion = null;

            if (pedidoActual) {
                const clienteCompletadoLI = document.querySelector(`[data-cliente-id=\"${pedidoActual.cliente}\"]`);
                if(clienteCompletadoLI && pedidoActual.intervaloEspera) {
                    clearInterval(pedidoActual.intervaloEspera);
                }
                clientesEnEspera = clientesEnEspera.filter(p => p !== pedidoActual);
                const clienteLi = document.querySelector(`[data-cliente-id="${pedidoActual.cliente}"]`);
                if (clienteLi && clienteLi.parentNode) {
                    clienteLi.parentNode.removeChild(clienteLi);
                }
            }
            pedidoActual = null;
            actualizarUI();

            const intercomunicador = document.querySelector('#intercomunicador');
            if (intercomunicador) {
                intercomunicador.classList.remove('pedido-activo');
            }

            const intercomunicadorP = intercomunicador.querySelector('p');
            if (intercomunicadorP) {
                intercomunicadorP.innerHTML = 'instrucciones de relleno';
            }
            const intercomunicadorImg = intercomunicador.querySelector('.arepa-pedido-img');
            if (intercomunicadorImg) {
                 intercomunicadorImg.style.display = 'none';
            }

            const orderPreview = document.getElementById('order-preview');
            if (orderPreview) {
                const orderImg = orderPreview.querySelector('img');
                const orderInstructions = orderPreview.querySelector('p');
                if (orderImg) {
                    orderImg.style.display = 'none';
                }
                 if (orderInstructions) {
                    orderInstructions.innerHTML = '';
                 }
                 if (botonDespachar) {
                    botonDespachar.style.display = 'none';
                 }
            }
        } else {
            mostrarNotificacion('No hay ingredientes en la arepa', 'error');
        }
        document.getElementById('register-checkbox').checked = true;




        //Para entrega final
        
        

        // Creo que no se tiene que comprobar si el cliente se esta atendiendo porque nuestro codigo solo maneja un cliente a la vez y el boton aparece cuando tienes aceptas el cliente
        if(areperaID != null) {
            try {
                const response = await fetch(`${SERVER_URL}/dispatch`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ restaurantId: areperaID, customerId: clienteDespacharId, preparedPortions: ingredientesADespachar, preparation: preparacionADespachar })
                });

                if (response.status === 200) {
                    const result = await response.text();
                    if (result === "OK") {
                        console.log("cliente despachado exitosamente");
                    const clienteAtendido = clientesEnEspera.find(c => c.cliente === pedidoActual.cliente);
                    if (clienteAtendido) {
                        estadisticas.clientesAtendidos++; // Incrementar clientes atendidos
                        if (clienteAtendido.tiempoEsperaMaximo) {
                            const tiempoEsperaActual = Date.now() - clienteAtendido.tiempoLlegada;
                            const pacienciaRestante = clienteAtendido.tiempoEsperaMaximo - tiempoEsperaActual;
                            const porcentajePaciencia = (pacienciaRestante / clienteAtendido.tiempoEsperaMaximo) * 100;

                            estadisticas.totalPacienciaDespachados += Math.max(0, porcentajePaciencia); // Sumar solo valores no negativos
                            estadisticas.pedidosConPacienciaRegistrada++; // Contar para el promedio
                        }
                    }
                    actualizarEstadisticasUI();     
                    } else {
                        mostrarNotificacion('Error en la respuesta OK del servidor.', 'error');
                        console.error("Respuesta 200 inesperada:", result);
                    }
                // aunque no deberia pasar, añado la condicion por si acaso
                } else if (response.status === 400) {
                    const textoError = await response.text();
                    mostrarNotificacion(`Error 400: ${textoError || 'No se pudo atender al cliente.'}`, 'error');
                    console.error("Error 400:", textoError);
                    return;
                } else if (response.status === 404) {
                    mostrarNotificacion('Error 404: cliente o arepera no validos');
                    console.error("Error 404, cliente o arepera no validos");
                    return;
                } else {
                    mostrarNotificacion('Error desconocido');
                    console.error("Error desconocido: ", response.status);
                    return;
                }
            } catch (error) {
                console.error('Error en la petición /dispatch:', error);
                mostrarNotificacion('Error de red al intentar atender al cliente.', 'error');
            }
        }
        mostrarSiColaEstaVacia()
    }

    async function despacharCliente() {
        const clienteDespacharId = pedidoActual.cliente;

        // Creo que no se tiene que comprobar si el cliente se esta atendiendo porque nuestro codigo solo maneja un cliente a la vez y el boton aparece cuando tienes aceptas el cliente
        if(areperaID != null) {
            try {
                const response = await fetch(`${SERVER_URL}/dispatch`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ restaurantId: areperaID, customerId: clienteDespacharId,  })
                });

                if (response.status === 200) {
                    const result = await response.text();
                    if (result === "OK") {
                        console.log("cliente despachado exitosamente");
                    const clienteAtendido = clientesEnEspera.find(c => c.cliente === pedidoActual.cliente);
                    if (clienteAtendido) {
                        estadisticas.clientesAtendidos++; // Incrementar clientes atendidos
                        if (clienteAtendido.tiempoEsperaMaximo) {
                            const tiempoEsperaActual = Date.now() - clienteAtendido.tiempoLlegada;
                            const pacienciaRestante = clienteAtendido.tiempoEsperaMaximo - tiempoEsperaActual;
                            const porcentajePaciencia = (pacienciaRestante / clienteAtendido.tiempoEsperaMaximo) * 100;

                            estadisticas.totalPacienciaDespachados += Math.max(0, porcentajePaciencia); // Sumar solo valores no negativos
                            estadisticas.pedidosConPacienciaRegistrada++; // Contar para el promedio
                        }
                    }
                    actualizarEstadisticasUI();     
                    } else {
                        mostrarNotificacion('Error en la respuesta OK del servidor.', 'error');
                        console.error("Respuesta 200 inesperada:", result);
                    }
                // aunque no deberia pasar, añado la condicion por si acaso
                } else if (response.status === 400) {
                    const textoError = await response.text();
                    mostrarNotificacion(`Error 400: ${textoError || 'No se pudo atender al cliente.'}`, 'error');
                    console.error("Error 400:", textoError);
                    return;
                } else if (response.status === 404) {
                    mostrarNotificacion('Error 404: cliente o arepera no validos');
                    console.error("Error 404, cliente o arepera no validos");
                    return;
                } else {
                    mostrarNotificacion('Error desconocido');
                    console.error("Error desconocido: ", response.status);
                    return;
                }
            } catch (error) {
                console.error('Error en la petición /attend:', error);
                mostrarNotificacion('Error de red al intentar atender al cliente.', 'error');
            }
        }

        if(pedidoActual) {
            const pedidoDespachado = clientesEnEspera.find(p => p.cliente === clienteDespacharId);

            // Para evitar errores se limpia el intervalo
            if (pedidoDespachado && pedidoDespachado.intervaloEspera) {
                clearInterval(pedidoDespachado.intervaloEspera);
            }

            // Limpiar el intercomunicador
            const intercomunicador = document.querySelector('#intercomunicador');
            if (intercomunicador) {
                intercomunicador.classList.remove('pedido-activo');
                intercomunicador.querySelector('p').innerHTML = 'instrucciones de relleno';
                const intercomunicadorImg = intercomunicador.querySelector('.arepa-pedido-img');
                if (intercomunicadorImg) {
                    intercomunicadorImg.style.display = 'none';
                }
                // Ocultar el botón despachar
                if (botonDespachar) {
                    botonDespachar.style.display = 'none';
                }
            }

            //Limpiar order preview
            const orderPreview = document.getElementById('order-preview');
            if (orderPreview) {
                const orderImg = orderPreview.querySelector('img');
                const orderInstructions = orderPreview.querySelector('p');
                if (orderImg) {
                    orderImg.style.display = 'none';
                }
                if (orderInstructions) {
                    orderInstructions.innerHTML = '';
                }
            }

            clientesEnEspera = clientesEnEspera.filter(p => p.cliente !== clienteDespacharId);

            const clienteLi = document.querySelector(`[data-cliente-id="${clienteDespacharId}"]`);
            if (clienteLi && clienteLi.parentNode) {
                clienteLi.parentNode.removeChild(clienteLi);
            }

            pedidoActual = null;

            mostrarNotificacion('Cliente despachado', 'exito');
            actualizarUI();

        } else {
            mostrarNotificacion('No ha aceptado ningun pedido, no se puede despachar', 'error')
        }
        mostrarSiColaEstaVacia()
    }
    

    function agregarRegistroPedido({cliente, nombre, masa, ingredientes, exito, fama, pago, mensaje}) {
        const lista = document.getElementById('lista-pedidos-completados');
        if (!lista) return;
        const li = document.createElement('li');

        // Imagen de la arepa objetivo (pedido)
        let imgPedido = 'images/arepaObjetivo.png';
        if (imagenesCombinacionesPopulares[nombre]) {
            imgPedido = imagenesCombinacionesPopulares[nombre];
        } else if (masa === 'Harina pan') {
            imgPedido = imagenesInventario['Arepa de Harina pan'];
        } else if (masa === 'Harina integral') {
            imgPedido = imagenesInventario['Arepa de Harina integral'];
        }

        // Imagen de la arepa entregada (igual que el pedido)
        let imgEntregada = imgPedido;

        li.innerHTML = `
            <h3>Cliente ${cliente !== null ? (cliente+1) : '-'}</h3>
            <img src="images/cliente${cliente !== null ? (cliente+1) : 1}.png" alt="cliente img"/>
            <p>Pedido: ${nombre}</p>
            <img src="${imgPedido}" alt="pedido img"/>
            <p>Arepa entregada:</p>
            <img src="${imgEntregada}" alt="arepa entregada img"/>
            <p>Ingredientes: ${ingredientes.join(', ')}</p>
            <p>Tipo de masa: ${masa}</p>
            <p>${exito ? '✅ Entrega correcta' : '❌ Entrega incorrecta'}</p>
            <p>Fama: ${fama > 0 ? '+' : ''}${fama}</p>
            <p>Pago: $${pago}</p>
            <p>${mensaje}</p>
        `;
        lista.insertBefore(li, lista.firstChild);

        publicarResenaArepaX({cliente, nombre, masa, ingredientes, exito});
    }

    function publicarResenaArepaX({cliente, nombre, masa, ingredientes, exito}) {

        const usuario = `Cliente ${cliente !== null ? (cliente+1) : '-'}`;
        const frasesPositivas = [
            '¡Excelente atención y arepa deliciosa! ⭐⭐⭐⭐⭐',
            '¡Me encantó mi arepa, volveré pronto! 😋',
            '¡Todo perfecto, recomendado! 👍',
            '¡La mejor arepa que he probado!',
            '¡Servicio rápido y sabroso!'
        ];
        const frasesNegativas = [
            'No era lo que pedí... 😠',
            'La arepa llegó mal, decepcionado. ⭐',
            'No me gustó la atención, no vuelvo.',
            'La arepa no tenía los ingredientes correctos.',
            'Muy mala experiencia, no lo recomiendo.'
        ];

        const contenido = exito
            ? frasesPositivas[Math.floor(Math.random()*frasesPositivas.length)]
            : frasesNegativas[Math.floor(Math.random()*frasesNegativas.length)];

        if (exito) {
            setFamaPorcentaje(fama + 5);
            mostrarNotificacion('¡Reseña positiva publicada en Arepa X! +5 fama', 'exito');
        } else {
            setFamaPorcentaje(fama - 7);
            mostrarNotificacion('Reseña negativa publicada en Arepa X. -7 fama', 'error');
        }

        postsArepaX.unshift({
            id: postIdCounter++,
            usuario: usuario,
            fotoPerfil: `images/cliente${cliente !== null ? (cliente+1) : 1}.png`,
            contenido: `Pedido: ${nombre} (${masa})\n${contenido}`,
            likes: Math.floor(Math.random()*10)+1,
            comentarios: Math.floor(Math.random()*3),
            tiempo: 'Ahora',
            esTrending: false
        });
        actualizarFeedArepaX();
    }

    function verificarPedidoCompletado(arepa, pedido) {

        const masaCorrecta = arepa.masaNombre === pedido.masa;
        
        const ingredientesCorrectos = pedido.ingredientes.every(ingrediente => 
            arepa.ingredientes.includes(ingrediente)
        );
        
        const sinIngredientesExtra = arepa.ingredientes.length === pedido.ingredientes.length;
        
        return masaCorrecta && ingredientesCorrectos && sinIngredientesExtra;
    }





    // ===== SISTEMA DE PAUSA =====





    function togglePausa() {
        juegoPausado = !juegoPausado;
        const pauseButton = document.getElementById('pause-button');
        const pauseModal = document.getElementById('pause-modal');
        pauseButton.textContent = juegoPausado ? '▶' : 'II';

        if (juegoPausado) {
            pauseButton.style.background = '#ff5722';
            pauseButton.classList.add('pausado');
            if (pauseModal) pauseModal.style.display = 'flex'; // Mostrar el pop-up
        } else {
            pauseButton.style.background = '#fff3cd';
            pauseButton.classList.remove('pausado');
            if (pauseModal) pauseModal.style.display = 'none'; // Ocultar el pop-up
        }
    }

    document.getElementById('btn-reiniciar-juego')?.addEventListener('click', function() {
        window.location.reload();
    });
    document.getElementById('btn-continuar-juego')?.addEventListener('click', function() {
        if (juegoPausado) togglePausa();
    });





    // ===== FUNCIÓN DE ACTUALIZACIÓN DE UI =====





    function actualizarEstadoEstaciones() {
        const masaPanDisponible = obtenerCantidadInventario('Masa de Harina pan');
        const masaIntegralDisponible = obtenerCantidadInventario('Masa de Harina integral');

        const arepaCocinadaInfo = document.querySelector('#mesa-de-preparacion h2');
        if (arepaCocinadaInfo) {
            if (arepaEnCoccion) {
                arepaCocinadaInfo.textContent = `Mesa de Preparación - Arepa ${arepaEnCoccion.masaNombre} cocinada seleccionada`;
            } else {
                arepaCocinadaInfo.textContent = 'Mesa de Preparación - Sin arepa cocinada seleccionada';
            }
        }
        
        const ingredientesInfo = document.querySelector('#mesa-de-preparacion p');
        if (ingredientesInfo && arepaEnPreparacion) {
            ingredientesInfo.textContent = `Ingredientes: ${arepaEnPreparacion.ingredientes.join(', ')}`;
        }
    }
    
    function actualizarUI() {
        const arepaMasa = document.querySelector('#arepa-section .arepa img');
        const textoMasa = document.querySelector('#arepa-section .arepa p');
        if (arepaMasa) {
            if (masaActual) {
                arepaMasa.src = masaActual.imagen;
                if (textoMasa) {
                    if (masaActual.amasada) {
                        textoMasa.textContent = `${masaActual.nombreCorto} amasada (lista para guardar)`;
                    } else {
                        textoMasa.textContent = `${masaActual.nombreCorto} creada con ${masaActual.harinaUsada} (necesita amasar)`;
                    }
                }
            } else {
                arepaMasa.src = 'images/masa-integral.PNG';
                if (textoMasa) {
                    textoMasa.textContent = 'Selecciona una masa del freezer para comenzar';
                }
            }
        }

        actualizarTextoMasa();
        

        
        const arepaRelleno = document.getElementById('arepa-preparacion-img');
        if (arepaRelleno && arepaEnPreparacion) {
            if (pedidoActual && pedidoActual.esCombinacionPopular && imagenesCombinacionesPopulares[pedidoActual.nombre]) {
                arepaRelleno.src = imagenesCombinacionesPopulares[pedidoActual.nombre];
            } else {
                arepaRelleno.src = arepaEnPreparacion.imagen;
            }
        }

    
        
        actualizarEstadoEstaciones();
        
        // Animar el chef si hay pedidos pendientes
        const chefImg = document.getElementById('chef-img');
        if (chefImg) {
            if (clientesEnEspera.length > 0) {
                chefImg.classList.add('pedidos-pendientes');
            } else {
                chefImg.classList.remove('pedidos-pendientes');
            }
        }
    }





    // ===== SISTEMA DE NOTIFICACIONES =====



    
    
    function mostrarNotificacion(mensaje, tipo = 'exito') {
        const notificacion = document.createElement('div');
        notificacion.className = `notificacion ${tipo}`;
        notificacion.textContent = mensaje;
        
        document.body.appendChild(notificacion);
        
        setTimeout(() => {
            if (notificacion.parentNode) {
                notificacion.parentNode.removeChild(notificacion);
            }
        }, 3000);
    }





    // ===== EVENT LISTENERS =====




    
    // Event listeners para botones de añadir al carrito
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', (e) => {
            const ingredienteItem = e.target.closest('.ingrediente-item');
            const nombreIngrediente = ingredienteItem.querySelector('.ingrediente').textContent;
            agregarAlCarrito(nombreIngrediente);
        });
    });

    // Event listeners para botones de hornillas
    document.addEventListener('click', (e) => {
        if (e.target.closest('.hornilla-item')) {
            const hornillaItem = e.target.closest('.hornilla-item');
            const hornillas = Array.from(document.querySelectorAll('.hornilla-item'));
            const hornillaId = hornillas.indexOf(hornillaItem) + 1;
            
            if (e.target.textContent.includes('colocar')) {
                colocarMasaEnHornilla(hornillaId);
            } else if (e.target.textContent.includes('sacar')) {
                sacarMasaDeHornilla(hornillaId);
            }
        }
    });

    // Event listeners para botones de ingredientes en relleno
    document.addEventListener('click', (e) => {
        if (e.target.textContent === 'Añadir' && e.target.closest('.ingrediente-a-añadir')) {
            const ingredienteItem = e.target.closest('.ingrediente-a-añadir');
            const nombreIngredienteHTML = ingredienteItem.querySelector('p').textContent;
            const nombreIngredienteInventario = obtenerNombreInventario(nombreIngredienteHTML);
            agregarIngredienteARelleno(nombreIngredienteInventario);
        }
    });

    // Event listeners para botones de arepas cocinadas en relleno
    document.addEventListener('click', (e) => {
        if (e.target.textContent === 'Seleccionar' && e.target.closest('.arepa-cocinada-item')) {
            const arepaItem = e.target.closest('.arepa-cocinada-item');
            const tipoArepa = arepaItem.dataset.tipo;
            seleccionarArepaCocinada(tipoArepa);
        }
    });

    // Botones de mesa de preparación
    document.addEventListener('click', (e) => {
        if (e.target.textContent === 'terminar arepa' && e.target.closest('#mesa-de-preparacion')) {
            terminarArepa();
        }
    });

    // Botón de pausa
    pauseButton.addEventListener('click', togglePausa);

    // Event listeners para el carrito
    document.querySelector('.checkout-btn')?.addEventListener('click', comprarCarrito);
    document.querySelector('.clear-cart')?.addEventListener('click', vaciarCarrito);

    // Event listeners para Arepa X
    document.getElementById('post-button')?.addEventListener('click', crearPost);
    
    // Event listener para Enter en el textarea
    document.getElementById('post-text')?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            crearPost();
        }
    });

    // Event listener de boton de inicio
    document.getElementById('checkbox-jugar').addEventListener('change', function() {
        // El juego funciona offline :)
        if(areperaID === null) {
            // Primer cliente
            agregarCliente();
        
            // Agregar clientes cada 10 segundos
            setInterval(agregarCliente, 10000);
        }  

        mostrarSiColaEstaVacia()
    }); 

    // Event listener para el boton despachar
    if (botonDespachar) {
        botonDespachar.addEventListener('click', despacharCliente);
    }





    // MAIN
    




    // Reloj, barra de fama y saldo
    setInterval(actualizarReloj, 1000);
    actualizarReloj();
    setFamaPorcentaje(fama);
    setSaldo(saldo);
    
    // Inicializar carrito
    actualizarCarritoUI();
    
    // Inicializar inventario UI después de agregar todos los ingredientes
    actualizarInventarioUI();

    // Inicializar feed de Arepa X
    actualizarFeedArepaX();
    
    // Inicializar texto de masa
    actualizarTextoMasa();
    
    // Iniciar generación de posts automáticos
    setTimeout(generarPostAutomatico, 10000 + Math.random() * 20000); // Entre 10-30 segundos

    // Configurar event listeners de masa
    configurarEventListenersMasa();

    actualizarInventarioUI();

    //Event listener estadisticas (taller)

    actualizarEstadisticasUI(); // Llama a la función para inicializar las estadísticas en la UI
    
}
);



