import * as echarts from 'echarts';

/**
 * Renders an ECharts option to an SVG string.
 *
 * @param option The ECharts option object or JSON string.
 * @param width The width of the chart.
 * @param height The height of the chart.
 * @returns The generated SVG string.
 */
export function renderChartSvg(option: any, width: number = 800, height: number = 600): string {
    // Check if option is a string and parse it, otherwise use as is
    const parsedOption = typeof option === 'string' ? JSON.parse(option) : option;

    // Use SSR mode for ECharts
    const chart = echarts.init(null, null, {
        renderer: 'svg',
        ssr: true,
        width: width,
        height: height
    });

    chart.setOption(parsedOption);

    const svg = chart.renderToSVGString();

    chart.dispose();

    return svg;
}
