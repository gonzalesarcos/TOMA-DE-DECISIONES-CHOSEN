import os
import subprocess
import re

html_path = os.path.abspath("index.html")
test_html_path = os.path.abspath("test_runner.html")

test_runner_content = """<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body>
<div id="test-output">RUNNING</div>
<iframe id="app-frame" src="index.html" style="width: 1200px; height: 900px;"></iframe>
<script>
window.addEventListener('load', () => {
  const frame = document.getElementById('app-frame');
  frame.onload = () => {
    const win = frame.contentWindow;
    const doc = frame.contentDocument;
    const errors = [];

    function assert(cond, msg) {
      if (!cond) {
        errors.push(msg);
        console.error('FAIL: ' + msg);
      } else {
        console.log('PASS: ' + msg);
      }
    }

    try {
      // 1. Check Header step labels
      const stepNodes = doc.querySelectorAll('#steps-progress button');
      assert(stepNodes.length === 6, 'Should have 6 step nodes');

      const step2Text = stepNodes[1].innerText.replace(/\\s+/g, ' ').trim();
      assert(step2Text.includes('Criterios') && step2Text.includes('(ABSOLUTO)'), 'Step 2 must say Criterios (ABSOLUTO), got: ' + step2Text);

      const step3Text = stepNodes[2].innerText.replace(/\\s+/g, ' ').trim();
      assert(step3Text.includes('Ranking') && step3Text.includes('(RELATIVO)'), 'Step 3 must say Ranking (RELATIVO), got: ' + step3Text);

      // Check HTML structure of step2 and step3
      assert(stepNodes[1].innerHTML.includes('(ABSOLUTO)'), 'Step 2 contains (ABSOLUTO)');
      assert(stepNodes[2].innerHTML.includes('(RELATIVO)'), 'Step 3 contains (RELATIVO)');

      // 2. Test getContextualCriteriaForQuestion for "con quien me casare"
      const critMarriage = win.getContextualCriteriaForQuestion('con quien me casare');
      assert(critMarriage.length === 5, 'Should return 5 criteria');
      assert(critMarriage[0].name === 'Valores compartidos', 'First criterion should be Valores compartidos, got: ' + critMarriage[0].name);

      // Test that all criteria in marriage are short (<= 4 words)
      critMarriage.forEach((c, i) => {
        const wordCount = c.name.trim().split(/\\s+/).length;
        assert(wordCount <= 4, 'Criterion ' + i + ' "' + c.name + '" should have <= 4 words, got ' + wordCount);
      });

      // Test cars
      const critCar = win.getContextualCriteriaForQuestion('que carro compro');
      critCar.forEach((c, i) => {
        const wordCount = c.name.trim().split(/\\s+/).length;
        assert(wordCount <= 4, 'Car criterion ' + i + ' should have <= 4 words');
      });

      // Test house
      const critHouse = win.getContextualCriteriaForQuestion('comprar casa o departamento');
      critHouse.forEach((c, i) => {
        const wordCount = c.name.trim().split(/\\s+/).length;
        assert(wordCount <= 4, 'House criterion ' + i + ' should have <= 4 words');
      });

      // 3. Test Step 2 UI & Dealbreaker sizing
      win.state.question = 'con quien me casare';
      win.setStep(2);
      
      // Add a criterion
      win.addCriterion('Valores compartidos', 90, true);
      const dealbreakerLabels = doc.querySelectorAll('#step-content label');
      assert(dealbreakerLabels.length >= 1, 'Should have dealbreaker label in Step 2');
      const dLabel = dealbreakerLabels[0];
      assert(dLabel.className.includes('text-[10px]'), 'Dealbreaker label should have text-[10px]');
      assert(dLabel.className.includes('px-2'), 'Dealbreaker label should have px-2');
      assert(dLabel.innerText.includes('No Negociable'), 'Should contain No Negociable');

      // 4. Test Step 3
      win.addCriterion('Confianza mutua', 85, false);
      win.setStep(3);
      assert(win.state.currentStep === 3, 'Should advance to step 3');

      // 5. Test Step 4
      win.setStep(4);
      win.addOption('Ana');
      win.addOption('Lucia');
      assert(win.state.options.length === 2, 'Should have 2 options');

      // 6. Test Step 5
      win.setStep(5);
      assert(win.state.currentStep === 5, 'Should advance to step 5');

      // 7. Test Step 6
      win.state.usage.freeRemaining = 5;
      win.setStep(6);
      assert(win.state.currentStep === 6, 'Should reach step 6');

      const outEl = document.getElementById('test-output');
      if (errors.length === 0) {
        outEl.innerText = 'ALL_TESTS_PASSED_SUCCESSFULLY';
      } else {
        outEl.innerText = 'FAILURES: ' + errors.join('; ');
      }
    } catch (e) {
      document.getElementById('test-output').innerText = 'EXCEPTION: ' + e.toString() + ' | ' + e.stack;
    }
  };
});
</script>
</body>
</html>
"""

with open(test_html_path, "w", encoding="utf-8") as f:
    f.write(test_runner_content)

chrome_path = r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
if not os.path.exists(chrome_path):
    chrome_path = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

print("Running headless Chrome...")
result = subprocess.run([
    chrome_path,
    "--headless",
    "--disable-gpu",
    "--virtual-time-budget=5000",
    "--run-all-compositor-stages-before-draw",
    "--dump-dom",
    f"file:///{test_html_path.replace(os.sep, '/')}"
], capture_output=True, text=True, encoding="utf-8")

dom = result.stdout
if "ALL_TESTS_PASSED_SUCCESSFULLY" in dom:
    print("SUCCESS: ALL_TESTS_PASSED_SUCCESSFULLY")
else:
    match = re.search(r'<div id="test-output">([^<]+)</div>', dom)
    if match:
        print("RESULT:", match.group(1))
    else:
        print("DOM OUTPUT (trimmed):", dom[:1000])

if os.path.exists(test_html_path):
    os.remove(test_html_path)
