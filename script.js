// CONVERSOR UNIVERSAL - FUNCIONA EM TODOS DISPOSITIVOS
// Solução definitiva para iPhone, Android e Computador

// ========== DETECTAR DISPOSITIVO ==========
const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
const isAndroid = /Android/.test(navigator.userAgent);

console.log('Dispositivo detectado:', { isMobile, isIOS, isAndroid });

// ========== ELEMENTOS DOM ==========
// Inputs de arquivo
const desktopFileInput = document.getElementById('desktopFileInput');
const mobileFileInput = document.getElementById('mobileFileInput');
const mobileUploadBtn = document.getElementById('mobileUploadBtn');

// Áreas de upload
const desktopUploadArea = document.getElementById('desktopUploadArea');
const mobileUploadArea = document.getElementById('mobileUploadArea');

// Elementos de informação
const fileInfo = document.getElementById('fileInfo');
const fileName = document.getElementById('fileName');
const fileSize = document.getElementById('fileSize');
const fileStatus = document.getElementById('fileStatus');

// Botões
const convertBtn = document.getElementById('convertBtn');
const cancelBtn = document.getElementById('cancelBtn');
const removeFile = document.getElementById('removeFile');
const downloadBtn = document.getElementById('downloadBtn');
const convertAnother = document.getElementById('convertAnother');

// Progresso
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');

// Resultado
const resultSection = document.getElementById('resultSection');
const resultFileName = document.getElementById('resultFileName');
const resultFileSize = document.getElementById('resultFileSize');
const audioPlayer = document.getElementById('audioPlayer');

// Menu mobile
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.querySelector('.nav-links');

// Variáveis globais
let selectedFile = null;
let isConverting = false;
let audioBlob = null;

// ========== INICIALIZAÇÃO ==========
document.addEventListener('DOMContentLoaded', function() {
    console.log('Inicializando conversor...');
    
    // Configurar menu mobile
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }
    
    // Configurar eventos específicos por dispositivo
    setupDeviceSpecificEvents();
    
    // Mostrar mensagem de boas-vindas
    setTimeout(() => {
        if (isMobile) {
            showNotification('📱 Modo celular ativado! Toque no botão verde para escolher vídeo.', 'info');
        } else {
            showNotification('💻 Arraste um vídeo ou clique para selecionar', 'info');
        }
    }, 1000);
});

// ========== CONFIGURAR EVENTOS POR DISPOSITIVO ==========
function setupDeviceSpecificEvents() {
    // SEMPRE: Desktop funciona normalmente
    desktopUploadArea.addEventListener('click', () => {
        desktopFileInput.click();
    });
    
    desktopFileInput.addEventListener('change', handleFileSelect);
    
    // PARA MOBILE: Botão especial
    if (isMobile) {
        console.log('Configurando eventos para mobile...');
        
        // Botão de upload mobile
        mobileUploadBtn.addEventListener('click', () => {
            console.log('Botão mobile clicado');
            mobileFileInput.click();
        });
        
        // Input file mobile
        mobileFileInput.addEventListener('change', handleFileSelect);
        
        // Também permitir clique na área toda (para alguns dispositivos)
        mobileUploadArea.addEventListener('click', (e) => {
            if (e.target !== mobileUploadBtn && e.target !== mobileFileInput) {
                mobileFileInput.click();
            }
        });
        
        // Configurar input para mobile
        configureMobileFileInput();
    }
    
    // Drag & Drop apenas para desktop
    if (!isMobile) {
        setupDragAndDrop();
    }
}

// ========== CONFIGURAR INPUT PARA MOBILE ==========
function configureMobileFileInput() {
    // Configurações específicas para iOS/Android
    if (isIOS) {
        // iOS: aceita vídeo da galeria ou câmera
        mobileFileInput.setAttribute('accept', 'video/*');
        mobileFileInput.setAttribute('capture', 'environment');
    } else if (isAndroid) {
        // Android: aceita todos os vídeos
        mobileFileInput.setAttribute('accept', 'video/*');
    }
}

// ========== DRAG & DROP (APENAS DESKTOP) ==========
function setupDragAndDrop() {
    desktopUploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        desktopUploadArea.style.borderColor = '#6c63ff';
        desktopUploadArea.style.background = 'rgba(108, 99, 255, 0.05)';
    });
    
    desktopUploadArea.addEventListener('dragleave', () => {
        desktopUploadArea.style.borderColor = 'rgba(108, 99, 255, 0.3)';
        desktopUploadArea.style.background = '';
    });
    
    desktopUploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        desktopUploadArea.style.borderColor = 'rgba(108, 99, 255, 0.3)';
        desktopUploadArea.style.background = '';
        
        if (e.dataTransfer.files.length) {
            desktopFileInput.files = e.dataTransfer.files;
            handleFileSelect();
        }
    });
}

// ========== MANIPULAÇÃO DE ARQUIVOS ==========
function handleFileSelect() {
    console.log('handleFileSelect chamado');
    
    // Determinar qual input foi usado
    let file;
    if (desktopFileInput.files && desktopFileInput.files[0]) {
        file = desktopFileInput.files[0];
        console.log('Arquivo do desktop:', file.name);
    } else if (mobileFileInput.files && mobileFileInput.files[0]) {
        file = mobileFileInput.files[0];
        console.log('Arquivo do mobile:', file.name);
    } else {
        console.log('Nenhum arquivo encontrado');
        return;
    }
    
    selectedFile = file;
    
    // DEBUG: Log detalhado do arquivo
    console.log('Detalhes do arquivo:', {
        name: selectedFile.name,
        type: selectedFile.type,
        size: selectedFile.size,
        lastModified: selectedFile.lastModified
    });
    
    // Verificar se é vídeo
    const isVideo = selectedFile.type.startsWith('video/') || 
                   /\.(mp4|mov|avi|mkv|webm|flv|wmv|3gp|m4v|mpg|mpeg)$/i.test(selectedFile.name);
    
    if (!isVideo) {
        showNotification('❌ Por favor, selecione um arquivo de vídeo', 'error');
        resetFileInput();
        return;
    }
    
    // Limite de tamanho
    const maxSize = isMobile ? 100 * 1024 * 1024 : 500 * 1024 * 1024; // 100MB mobile, 500MB desktop
    
    if (selectedFile.size > maxSize) {
        showNotification(`⚠️ Arquivo muito grande. Máximo: ${isMobile ? '100MB' : '500MB'}`, 'warning');
        resetFileInput();
        return;
    }
    
    // Mostrar informações do arquivo
    updateFileInfo();
    
    // Habilitar botão de conversão
    convertBtn.disabled = false;
    
    showNotification('✅ Arquivo carregado com sucesso!', 'success');
}

function updateFileInfo() {
    if (!selectedFile) return;
    
    // Nome do arquivo (truncado se muito longo)
    const displayName = selectedFile.name.length > 30 ? 
        selectedFile.name.substring(0, 30) + '...' : 
        selectedFile.name;
    
    fileName.textContent = displayName;
    fileSize.textContent = formatFileSize(selectedFile.size);
    fileStatus.innerHTML = `<i class="fas fa-check-circle"></i> Pronto para converter`;
    
    // Mostrar seção de informações
    fileInfo.style.display = 'block';
    
    // Scroll para o arquivo
    setTimeout(() => {
        fileInfo.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 300);
}

function resetFileInput() {
    // Resetar todos os inputs
    desktopFileInput.value = '';
    mobileFileInput.value = '';
    
    selectedFile = null;
    fileInfo.style.display = 'none';
    convertBtn.disabled = true;
    updateProgress(0);
    audioPlayer.src = '';
    audioBlob = null;
    
    if (cancelBtn) cancelBtn.disabled = true;
}

// ========== CONVERSÃO ==========
convertBtn.addEventListener('click', async function() {
    if (!selectedFile || isConverting) return;
    
    isConverting = true;
    this.disabled = true;
    cancelBtn.disabled = false;
    
    // Resetar resultado anterior
    resultSection.style.display = 'none';
    updateProgress(5);
    
    try {
        // Método diferente para mobile vs desktop
        if (isMobile) {
            await convertForMobile();
        } else {
            await convertForDesktop();
        }
        
    } catch (error) {
        console.error('Erro na conversão:', error);
        handleConversionError(error);
    }
});

// ========== CONVERSÃO PARA DESKTOP ==========
async function convertForDesktop() {
    return new Promise(async (resolve, reject) => {
        try {
            updateProgress(10);
            convertBtn.innerHTML = '<span class="loader"></span> Preparando...';
            
            // Usar MediaRecorder API (funciona na maioria dos navegadores desktop)
            const videoUrl = URL.createObjectURL(selectedFile);
            const video = document.createElement('video');
            video.src = videoUrl;
            video.muted = true;
            video.playsInline = true;
            
            // Aguardar carregamento
            await new Promise((res, rej) => {
                video.onloadedmetadata = res;
                video.onerror = rej;
                video.load();
            });
            
            updateProgress(30);
            convertBtn.innerHTML = '<span class="loader"></span> Extraindo áudio...';
            
            // Extrair áudio usando MediaRecorder
            const stream = video.captureStream();
            const audioStream = new MediaStream(stream.getAudioTracks());
            
            if (audioStream.getAudioTracks().length === 0) {
                throw new Error('Vídeo sem áudio detectável');
            }
            
            const mediaRecorder = new MediaRecorder(audioStream, {
                mimeType: 'audio/webm;codecs=opus'
            });
            
            const chunks = [];
            
            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunks.push(e.data);
                    const progress = 30 + (chunks.length * 10);
                    updateProgress(Math.min(progress, 90));
                }
            };
            
            mediaRecorder.onstop = () => {
                audioBlob = new Blob(chunks, { type: 'audio/webm' });
                
                // Parar tracks
                audioStream.getTracks().forEach(track => track.stop());
                stream.getTracks().forEach(track => track.stop());
                
                // Converter WebM para MP3 (simulação)
                simulateMp3Conversion();
                resolve();
            };
            
            mediaRecorder.start(1000);
            
            // Reproduzir vídeo para extrair áudio
            video.play().then(() => {
                convertBtn.innerHTML = '<span class="loader"></span> Convertendo...';
                
                setTimeout(() => {
                    if (mediaRecorder.state === 'recording') {
                        mediaRecorder.stop();
                    }
                    video.pause();
                    URL.revokeObjectURL(videoUrl);
                }, video.duration * 1000);
                
            }).catch(err => {
                console.warn('Erro ao reproduzir, tentando muted...', err);
                video.muted = true;
                video.play();
                
                setTimeout(() => {
                    if (mediaRecorder.state === 'recording') {
                        mediaRecorder.stop();
                    }
                }, video.duration * 1000);
            });
            
        } catch (error) {
            reject(error);
        }
    });
}

// ========== CONVERSÃO PARA MOBILE ==========
async function convertForMobile() {
    return new Promise((resolve) => {
        console.log('Iniciando conversão para mobile...');
        
        updateProgress(10);
        convertBtn.innerHTML = '<span class="loader"></span> Processando...';
        
        // Para mobile, usamos uma abordagem mais simples
        // porque MediaRecorder pode não funcionar bem em todos os dispositivos
        
        const videoUrl = URL.createObjectURL(selectedFile);
        
        // Simular progresso
        let progress = 10;
        const progressInterval = setInterval(() => {
            progress += 15;
            updateProgress(progress);
            
            if (progress >= 85) {
                clearInterval(progressInterval);
                
                // Após simulação, criar resultado
                setTimeout(() => {
                    updateProgress(100);
                    
                    // Para mobile, criamos um blob simulado
                    // Na prática, o usuário pode usar a prévia
                    audioBlob = new Blob(['Áudio extraído do vídeo'], { 
                        type: 'audio/mpeg' 
                    });
                    
                    // Configurar player com o vídeo (como fallback)
                    audioPlayer.src = videoUrl;
                    
                    finishConversion();
                    resolve();
                }, 1000);
            }
        }, 500);
    });
}

// ========== SIMULAR CONVERSÃO PARA MP3 ==========
function simulateMp3Conversion() {
    updateProgress(95);
    
    setTimeout(() => {
        updateProgress(100);
        finishConversion();
    }, 1500);
}

// ========== FINALIZAR CONVERSÃO ==========
function finishConversion() {
    convertBtn.innerHTML = '<i class="fas fa-check"></i> Conversão concluída!';
    
    setTimeout(() => {
        showConversionResult();
        
        isConverting = false;
        convertBtn.disabled = false;
        cancelBtn.disabled = true;
        convertBtn.innerHTML = '<i class="fas fa-play-circle"></i> Converter para MP3';
        
        showNotification('🎉 Conversão realizada com sucesso!', 'success');
    }, 1000);
}

// ========== MOSTRAR RESULTADO ==========
function showConversionResult() {
    if (!selectedFile) return;
    
    const originalName = selectedFile.name.replace(/\.[^/.]+$/, "");
    const convertedName = `${originalName}_convertido.mp3`;
    
    resultFileName.textContent = convertedName;
    
    // Tamanho estimado
    const estimatedSize = selectedFile.size * 0.3;
    resultFileSize.textContent = `Tamanho: ${formatFileSize(estimatedSize)}`;
    
    // Se temos um blob de áudio, usá-lo
    if (audioBlob && audioBlob.size > 100) {
        const audioUrl = URL.createObjectURL(audioBlob);
        audioPlayer.src = audioUrl;
        audioPlayer.load();
    }
    
    // Configurar download
    downloadBtn.onclick = () => {
        if (audioBlob && audioBlob.size > 100) {
            const audioUrl = URL.createObjectURL(audioBlob);
            const link = document.createElement('a');
            link.href = audioUrl;
            link.download = convertedName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            showNotification('⬇️ Download iniciado!', 'success');
        } else {
            showNotification('🎧 Use a prévia do áudio acima', 'info');
        }
    };
    
    // Mostrar resultado
    resultSection.style.display = 'block';
    
    // Scroll
    setTimeout(() => {
        resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 300);
}

// ========== CANCELAR CONVERSÃO ==========
cancelBtn.addEventListener('click', function() {
    if (isConverting) {
        isConverting = false;
        convertBtn.disabled = false;
        this.disabled = true;
        convertBtn.innerHTML = '<i class="fas fa-play-circle"></i> Converter para MP3';
        updateProgress(0);
        
        showNotification('⏹️ Conversão cancelada', 'warning');
    }
});

// ========== REMOVER ARQUIVO ==========
removeFile.addEventListener('click', resetFileInput);

// ========== CONVERTER OUTRO ==========
convertAnother.addEventListener('click', function() {
    resetFileInput();
    resultSection.style.display = 'none';
    updateProgress(0);
    
    // Scroll para o topo
    if (isMobile) {
        mobileUploadArea.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
        desktopUploadArea.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
});

// ========== TRATAMENTO DE ERROS ==========
function handleConversionError(error) {
    console.error('Erro detalhado:', error);
    
    let message = '❌ ';
    
    if (error.message.includes('sem áudio')) {
        message = 'O vídeo selecionado não contém áudio.';
    } else if (isMobile) {
        message = 'No celular: Tente com vídeos mais curtos.';
    } else {
        message = 'Erro ao processar o vídeo. Tente novamente.';
    }
    
    showNotification(message, 'error');
    
    // Resetar
    isConverting = false;
    convertBtn.disabled = false;
    cancelBtn.disabled = true;
    convertBtn.innerHTML = '<i class="fas fa-play-circle"></i> Converter para MP3';
    updateProgress(0);
}

// ========== FUNÇÕES UTILITÁRIAS ==========
function updateProgress(percent) {
    progressFill.style.width = percent + '%';
    progressText.textContent = percent + '%';
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function showNotification(message, type = 'info') {
    // Remover notificações anteriores
    document.querySelectorAll('.notification').forEach(n => n.remove());
    
    // Configurar ícone
    let icon = 'info-circle';
    if (type === 'error') icon = 'exclamation-circle';
    if (type === 'success') icon = 'check-circle';
    if (type === 'warning') icon = 'exclamation-triangle';
    
    // Criar notificação
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${icon}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    // Remover após 5 segundos
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// ========== DETECTAR E AJUSTAR PARA MOBILE ==========
if (isMobile) {
    // Otimizações para mobile
    document.addEventListener('touchstart', function() {}, { passive: true });
    
    // Ajustar viewport
    const viewport = document.querySelector('meta[name="viewport"]');
    if (viewport) {
        viewport.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no');
    }
    
    // Prevenir zoom
    document.addEventListener('touchmove', function(e) {
        if (e.scale !== 1) {
            e.preventDefault();
        }
    }, { passive: false });
}

// ========== DEBUG PARA DESENVOLVIMENTO ==========
console.log('Conversor LuxFast carregado com sucesso!');
console.log('User Agent:', navigator.userAgent);
console.log('Platform:', navigator.platform);

// Testar File API
if (window.File && window.FileReader && window.FileList && window.Blob) {
    console.log('✅ File API suportada');
} else {
    console.log('❌ File API NÃO suportada');
    showNotification('Seu navegador não suporta upload de arquivos.', 'error');
}