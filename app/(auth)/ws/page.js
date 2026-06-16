export default function WS() {
	const ws = new WebSocket(
    `ws://localhost:8003/ws`
	)
	return ( 
		<div>
			hello
		</div>
	)
}