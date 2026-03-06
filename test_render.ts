import { renderChartSvg } from './src/renderer';

const option = {
    title: {
        text: 'ECharts Getting Started Example'
    },
    tooltip: {},
    legend: {
        data: ['sales']
    },
    xAxis: {
        data: ['common', 'shirt', 'cardigan', 'chiffon', 'pants', 'heels', 'socks']
    },
    yAxis: {},
    series: [
        {
            name: 'sales',
            type: 'bar',
            data: [5, 20, 36, 10, 10, 20]
        }
    ]
};

try {
    const svg = renderChartSvg(option);
    console.log('Successfully generated SVG:');
    console.log(svg.substring(0, 200) + '...'); // Print first 200 chars
    if (svg.startsWith('<svg')) {
        console.log('Verification PASSED: Output starts with <svg');
    } else {
        console.error('Verification FAILED: Output does not start with <svg');
        process.exit(1);
    }
} catch (error) {
    console.error('Verification FAILED with error:', error);
    process.exit(1);
}
