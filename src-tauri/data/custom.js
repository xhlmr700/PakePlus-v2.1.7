window.addEventListener("DOMContentLoaded",()=>{const t=document.createElement("script");t.src="https://www.googletagmanager.com/gtag/js?id=G-W5GKHM0893",t.async=!0,document.head.appendChild(t);const n=document.createElement("script");n.textContent="window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());gtag('config', 'G-W5GKHM0893');",document.body.appendChild(n)});const hookClick = (e) => {
    const origin = e.target.closest('a');
    const isBaseTargetBlank = document.querySelector('head base[target="_blank"]');
    
    if (origin && origin.href) {
        // 检查是否是下载链接
        const isDownloadLink = origin.hasAttribute('download') || 
                               origin.href.match(/\.(exe|zip|rar|7z|tar|gz|pdf|doc|docx|xls|xlsx|ppt|pptx|mp4|mp3|avi|mov|jpg|png|gif|txt|csv)$/i);
        
        if (isDownloadLink) {
            e.preventDefault();
            console.log('Download link detected:', origin.href);
            
            // 1. 尝试使用electron API（如果可用）
            if (window.electron && window.electron.showSaveDialog) {
                // 获取建议的文件名
                const defaultName = origin.getAttribute('download') || 
                                    origin.href.split('/').pop().split('?')[0];
                
                // 显示保存对话框
                window.electron.showSaveDialog({
                    defaultPath: defaultName,
                    filters: [
                        { name: 'All Files', extensions: ['*'] }
                    ]
                }).then(result => {
                    if (!result.canceled && result.filePath) {
                        // 调用下载API
                        window.electron.downloadFile(origin.href, result.filePath);
                    }
                });
            }
            // 2. 如果是网页环境，使用HTML5 download属性
            else if ('download' in document.createElement('a')) {
                const a = document.createElement('a');
                a.href = origin.href;
                a.download = origin.getAttribute('download') || origin.href.split('/').pop().split('?')[0];
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
            }
            // 3. 回退方案
            else {
                location.href = origin.href;
            }
            return;
        }
        
        // 处理普通链接（保持原有逻辑）
        if ((origin.target === '_blank') || (origin && origin.href && isBaseTargetBlank)) {
            e.preventDefault();
            location.href = origin.href;
        }
    }
};

// 修改window.open处理下载
window.open = function (url, target, features) {
    console.log('window.open called:', url, target, features);
    
    // 检查是否是下载链接
    const isDownloadUrl = url && url.match(/\.(exe|zip|rar|7z|tar|gz|pdf|doc|docx|xls|xlsx|ppt|pptx|mp4|mp3|avi|mov|jpg|png|gif|txt|csv)$/i);
    
    if (isDownloadUrl) {
        console.log('Download via window.open:', url);
        
        // 使用electron API选择保存路径
        if (window.electron && window.electron.showSaveDialog) {
            const defaultName = url.split('/').pop().split('?')[0];
            window.electron.showSaveDialog({
                defaultPath: defaultName,
                filters: [{ name: 'All Files', extensions: ['*'] }]
            }).then(result => {
                if (!result.canceled && result.filePath) {
                    window.electron.downloadFile(url, result.filePath);
                }
            });
            return null;
        }
        
        // 普通浏览器环境
        location.href = url;
        return null;
    }
    
    // 普通链接重定向
    location.href = url;
    return null;
};

document.addEventListener('click', hookClick, { capture: true });