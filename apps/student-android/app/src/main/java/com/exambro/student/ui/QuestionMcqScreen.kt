package com.exambro.student.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.exambro.student.data.LiveQuestion

@Composable
fun QuestionMcqScreen(
    question: LiveQuestion,
    onSelectAnswer: (String) -> Unit,
) {
    Column(
        modifier = Modifier.fillMaxWidth().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Text(question.content, style = MaterialTheme.typography.titleMedium)

        if (question.options.isEmpty()) {
            Button(onClick = { onSelectAnswer("A") }) {
                Text("Pilih Jawaban A")
            }
        } else {
            question.options.forEach { option ->
                Button(onClick = { onSelectAnswer(option.key) }) {
                    Text("${option.key}. ${option.text}")
                }
            }
        }
    }
}
