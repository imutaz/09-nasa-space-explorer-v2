const puppeteer = require('puppeteer');

(async () => {
  try {
    const browser = await puppeteer.launch({
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();

    page.on('console', msg => {
      const args = msg.args();
      // print the message text; handle objects
      Promise.all(args.map(a => a.jsonValue().catch(() => a.toString()))).then(vals => {
        console.log('[PAGE]', vals.join(' '));
      });
    });
    page.on('pageerror', err => console.error('[PAGE ERROR]', err.toString()));
    page.on('requestfailed', req => {
      const failure = req.failure();
      console.warn('[REQUEST FAILED]', req.url(), failure && failure.errorText);
    });

    console.log('Opening page...');
    await page.goto('http://127.0.0.1:8000/', { waitUntil: 'networkidle2', timeout: 30000 });

    // wait a bit for deferred scripts and network activity
    await page.waitForTimeout(1500);

    console.log('Done. Closing browser.');
    await browser.close();
  } catch (err) {
    console.error('Headless run failed:', err);
    process.exitCode = 2;
  }
})();
