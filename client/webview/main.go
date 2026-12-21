// 로봇 투기장 데모 - 작은 윈도우 프로그램 (윈도우에 이미 들어 있는 Edge WebView2로 게임을 띄움)
// 게임 파일(game/)을 exe 안에 넣고, 이 컴퓨터 안에서만 열리는 주소(127.0.0.1)로 내준다.
// 만드는 법: client/README.md 참고 (node build.js --webview)
package main

import (
	"embed"
	"io/fs"
	"net"
	"net/http"
	"os"
	"path"
	"path/filepath"
	"strings"
	"syscall"
	"unsafe"

	webview2 "github.com/jchv/go-webview2"
)

//go:embed all:game
var game embed.FS

var version = "dev"

// 윈도우 레지스트리의 파일 형식 설정에 따라 .js가 text/plain으로 나가면 모듈이 막히므로 직접 정한다
var mimeOf = map[string]string{
	".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
	".css": "text/css; charset=utf-8", ".json": "application/json", ".md": "text/plain; charset=utf-8",
	".glb": "model/gltf-binary", ".ogg": "audio/ogg", ".mp3": "audio/mpeg", ".webp": "image/webp", ".png": "image/png",
	".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".wasm": "application/wasm",
}

var (
	user32           = syscall.NewLazyDLL("user32.dll")
	shell32          = syscall.NewLazyDLL("shell32.dll")
	pMessageBox      = user32.NewProc("MessageBoxW")
	pGetWindowLong   = user32.NewProc("GetWindowLongPtrW")
	pSetWindowLong   = user32.NewProc("SetWindowLongPtrW")
	pSetWindowPos    = user32.NewProc("SetWindowPos")
	pGetWindowRect   = user32.NewProc("GetWindowRect")
	pMonitorFromWin  = user32.NewProc("MonitorFromWindow")
	pGetMonitorInfo  = user32.NewProc("GetMonitorInfoW")
	pShellExecute    = shell32.NewProc("ShellExecuteW")
)

type rect struct{ L, T, R, B int32 }
type monInfo struct {
	Size          uint32
	Monitor, Work rect
	Flags         uint32
}

const gwlStyle = ^uintptr(15) // -16
const wsOverlappedWindow = 0x00CF0000

var full bool
var saved rect
var savedStyle uintptr

func toggleFull(hwnd uintptr) {
	if !full {
		savedStyle, _, _ = pGetWindowLong.Call(hwnd, gwlStyle)
		pGetWindowRect.Call(hwnd, uintptr(unsafe.Pointer(&saved)))
		mon, _, _ := pMonitorFromWin.Call(hwnd, 2)
		mi := monInfo{Size: uint32(unsafe.Sizeof(monInfo{}))}
		pGetMonitorInfo.Call(mon, uintptr(unsafe.Pointer(&mi)))
		pSetWindowLong.Call(hwnd, gwlStyle, savedStyle&^wsOverlappedWindow)
		m := mi.Monitor
		pSetWindowPos.Call(hwnd, 0, uintptr(m.L), uintptr(m.T), uintptr(m.R-m.L), uintptr(m.B-m.T), 0x0020|0x0040)
	} else {
		pSetWindowLong.Call(hwnd, gwlStyle, savedStyle)
		s := saved
		pSetWindowPos.Call(hwnd, 0, uintptr(s.L), uintptr(s.T), uintptr(s.R-s.L), uintptr(s.B-s.T), 0x0020|0x0040)
	}
	full = !full
}

func w16(s string) uintptr { p, _ := syscall.UTF16PtrFromString(s); return uintptr(unsafe.Pointer(p)) }

func main() {
	sub, _ := fs.Sub(game, "game")
	files := http.FileServer(http.FS(sub))
	h := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if t, ok := mimeOf[strings.ToLower(path.Ext(r.URL.Path))]; ok {
			w.Header().Set("Content-Type", t)
		}
		w.Header().Set("Cache-Control", "no-cache")
		files.ServeHTTP(w, r)
	})
	// 같은 주소(포트)를 써야 저장한 기체(localStorage)가 다음 실행에도 남는다. 막혀 있으면 다음 번호
	var ln net.Listener
	var err error
	for p := 47321; p < 47341; p++ {
		if ln, err = net.Listen("tcp", "127.0.0.1:"+itoa(p)); err == nil {
			break
		}
	}
	if ln == nil {
		ln, _ = net.Listen("tcp", "127.0.0.1:0")
	}
	go http.Serve(ln, h)
	base := "http://" + ln.Addr().String()

	os.Setenv("WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS", "--autoplay-policy=no-user-gesture-required --ignore-gpu-blocklist")
	data := filepath.Join(os.Getenv("LOCALAPPDATA"), "RobotArenaDemo")
	w := webview2.NewWithOptions(webview2.WebViewOptions{
		Debug: false, AutoFocus: true, DataPath: data,
		WindowOptions: webview2.WindowOptions{Title: "로봇 투기장 데모", Width: 1280, Height: 800, Center: true},
	})
	if w == nil {
		pMessageBox.Call(0, w16("이 컴퓨터에 Microsoft Edge WebView2가 없어요.\n확인을 누르면 내려받는 페이지를 열어요. 설치한 뒤 다시 실행해 주세요.\n(윈도우 10·11은 대부분 이미 들어 있어요)"), w16("로봇 투기장 데모"), 0x40)
		pShellExecute.Call(0, w16("open"), w16("https://go.microsoft.com/fwlink/p/?LinkId=2124703"), 0, 0, 1)
		return
	}
	defer w.Destroy()
	hwnd := uintptr(w.Window())
	w.Bind("raQuit", func() { w.Terminate() })
	w.Bind("raFull", func() { w.Dispatch(func() { toggleFull(hwnd) }) })
	w.Init(`window.RA_CLIENT={version:` + quote(version) + `,quit:()=>raQuit(),fullscreen:()=>raFull(),home:()=>{location.href='/start.html'}};
addEventListener('keydown',e=>{if(e.key==='F11'){e.preventDefault();raFull()}else if(e.key==='F1'){e.preventDefault();location.href='/start.html'}},true);`)
	w.Navigate(base + "/start.html")
	w.Run()
}

func itoa(n int) string {
	if n == 0 {
		return "0"
	}
	s := ""
	for n > 0 {
		s = string(rune('0'+n%10)) + s
		n /= 10
	}
	return s
}

func quote(s string) string { return "'" + strings.ReplaceAll(s, "'", "") + "'" }
