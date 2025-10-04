WeatherCard.tsx:30  Uncaught TypeError: Cannot read properties of undefined (reading 'country')
    at WeatherCard (WeatherCard.tsx:30:85)
    at renderWithHooks (react-dom.development.js:15486:18)
    at updateFunctionComponent (react-dom.development.js:19617:20)
    at beginWork (react-dom.development.js:21640:16)
    at HTMLUnknownElement.callCallback2 (react-dom.development.js:4164:14)
    at Object.invokeGuardedCallbackDev (react-dom.development.js:4213:16)
    at invokeGuardedCallback (react-dom.development.js:4277:31)
    at beginWork$1 (react-dom.development.js:27490:7)
    at performUnitOfWork (react-dom.development.js:26596:12)
    at workLoopSync (react-dom.development.js:26505:5)
WeatherCard.tsx:30  Uncaught TypeError: Cannot read properties of undefined (reading 'country')
    at WeatherCard (WeatherCard.tsx:30:85)
    at renderWithHooks (react-dom.development.js:15486:18)
    at updateFunctionComponent (react-dom.development.js:19617:20)
    at beginWork (react-dom.development.js:21640:16)
    at HTMLUnknownElement.callCallback2 (react-dom.development.js:4164:14)
    at Object.invokeGuardedCallbackDev (react-dom.development.js:4213:16)
    at invokeGuardedCallback (react-dom.development.js:4277:31)
    at beginWork$1 (react-dom.development.js:27490:7)
    at performUnitOfWork (react-dom.development.js:26596:12)
    at workLoopSync (react-dom.development.js:26505:5)
react-dom.development.js:18704  The above error occurred in the <WeatherCard> component:

    at WeatherCard (http://localhost:5173/src/components/WeatherCard/WeatherCard.tsx?t=1759600212050:19:24)
    at div
    at DashboardPage (http://localhost:5173/src/pages/Dashboard/DashboardPage.tsx?t=1759600275383:24:41)
    at RenderedRoute (http://localhost:5173/node_modules/.vite/deps/react-router-dom.js?v=40d8403c:4088:5)
    at Outlet (http://localhost:5173/node_modules/.vite/deps/react-router-dom.js?v=40d8403c:4494:26)
    at main
    at div
    at div
    at Layout (http://localhost:5173/src/components/Layout/Layout.tsx:23:31)
    at RenderedRoute (http://localhost:5173/node_modules/.vite/deps/react-router-dom.js?v=40d8403c:4088:5)
    at Routes (http://localhost:5173/node_modules/.vite/deps/react-router-dom.js?v=40d8403c:4558:5)
    at Router (http://localhost:5173/node_modules/.vite/deps/react-router-dom.js?v=40d8403c:4501:15)
    at BrowserRouter (http://localhost:5173/node_modules/.vite/deps/react-router-dom.js?v=40d8403c:5247:5)
    at App

Consider adding an error boundary to your tree to customize error handling behavior.
Visit https://reactjs.org/link/error-boundaries to learn more about error boundaries.
logCapturedError @ react-dom.development.js:18704
react-dom.development.js:26962  Uncaught TypeError: Cannot read properties of undefined (reading 'country')
    at WeatherCard (WeatherCard.tsx:30:85)
    at renderWithHooks (react-dom.development.js:15486:18)
    at updateFunctionComponent (react-dom.development.js:19617:20)
    at beginWork (react-dom.development.js:21640:16)
    at beginWork$1 (react-dom.development.js:27465:14)
    at performUnitOfWork (react-dom.development.js:26596:12)
    at workLoopSync (react-dom.development.js:26505:5)
    at renderRootSync (react-dom.development.js:26473:7)
    at recoverFromConcurrentError (react-dom.development.js:25889:20)
    at performConcurrentWorkOnRoot (react-dom.development.js:25789:22)
[NEW] Explain Console errors by using Copilot in Edge: click
         
         to explain an error. 
        Learn more
        Don't show again
