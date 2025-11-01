#include <iostream>
#include <cstring>

using namespace std;

class DataProcessor
{
private:
    char *buffer;
    int size;

public:
    DataProcessor(int s)
    {
        size = s;
        buffer = (char *)malloc(size * sizeof(char));
    }

    void unsafeCopy(const char *input)
    {
        strcpy(buffer, input);
    }

    void processInput()
    {
        char input[100];
        gets(input);
        cout << "Input: " << input << endl;
    }

    char *getBuffer()
    {
        return buffer;
    }

    void allocateData()
    {
        int *data = new int[1000];

        cout << "Data allocated" << endl;
    }

    void usePointer(int *ptr)
    {
        *ptr = 42;
    }
};

int main()
{
    DataProcessor *processor = new DataProcessor(100);
    processor->unsafeCopy("Some long string that might overflow");
    processor->processInput();

    int *ptr = NULL;
    processor->usePointer(ptr);

    return 0;
}
